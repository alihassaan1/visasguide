import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";
import { requireAdmin } from "../_shared/adminAuth.ts";
import { emailShell, facebookCard, firstName, unsubscribeUrlFor } from "../_shared/emailLayout.ts";
import { loadFacebook } from "../_shared/emailSettings.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface CampaignEmailRequest {
  subject: string;
  content: string;
  from_name?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const unauth = await requireAdmin(req, corsHeaders);
  if (unauth) return unauth;

  try {
    const { subject, content, from_name = "Visas Guide" }: CampaignEmailRequest = await req.json();

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Create campaign record first
    const { data: campaign, error: campaignError } = await supabase
      .from("email_campaigns")
      .insert({
        subject,
        content,
        sent_count: 0,
        opened_count: 0,
        clicked_count: 0,
      })
      .select()
      .single();

    if (campaignError) {
      console.error("Error creating campaign:", campaignError);
      throw campaignError;
    }

    const campaignId = campaign.id;
    console.log(`Campaign created with ID: ${campaignId}`);

    // Get all active subscribers
    const { data: subscribers, error } = await supabase
      .from('newsletter_subscribers')
      .select('email, name')
      .eq('is_active', true);

    if (error) throw error;

    if (!subscribers || subscribers.length === 0) {
      return new Response(
        JSON.stringify({ message: "No active subscribers found", campaignId }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Add UTM parameters to links in content
    const addUtmToLinks = (html: string, cid: string): string => {
      return html.replace(
        /href="(https?:\/\/visas\.guide[^"]*)"/gi,
        (match, url) => {
          const separator = url.includes('?') ? '&' : '?';
          return `href="${url}${separator}utm_source=newsletter&utm_medium=email&utm_campaign=${cid}"`;
        }
      );
    };

    const fb = await loadFacebook();

    // Send emails in batches to avoid rate limits
    const batchSize = 50;
    const results = [];
    
    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (subscriber) => {
        try {
          let personalizedContent = content.replace(/\{name\}/g, firstName(subscriber.name));
          personalizedContent = addUtmToLinks(personalizedContent, campaignId);
          
          // Build tracking pixel URL
          const trackingPixelUrl = `${supabaseUrl}/functions/v1/track-email-open?cid=${campaignId}&email=${encodeURIComponent(subscriber.email)}`;
          
          const emailResponse = await resend.emails.send({
            from: `${from_name} <info@visas.guide>`,
            to: [subscriber.email],
            subject: subject,
            html: emailShell({
              label: "Newsletter",
              preheader: subject,
              body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.65;color:#0f1f3d;">${personalizedContent}</div><div style="height:26px"></div>${facebookCard(fb.url, fb.followers)}`,
              unsubscribeUrl: unsubscribeUrlFor(subscriber.email),
              reason: "You are receiving this because you subscribed to the Visas.Guide newsletter.",
              trailer: `<img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />`,
            }),
            headers: { "List-Unsubscribe": `<${unsubscribeUrlFor(subscriber.email)}>` },
          });
          
          return { email: subscriber.email, status: 'sent', id: emailResponse.id };
        } catch (error: any) {
          return { email: subscriber.email, status: 'failed', error: error.message };
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Add delay between batches to respect rate limits
      if (i + batchSize < subscribers.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const successCount = results.filter(r => r.status === 'sent').length;
    const failureCount = results.filter(r => r.status === 'failed').length;

    // Update campaign with sent count
    await supabase
      .from("email_campaigns")
      .update({ sent_count: successCount, sent_at: new Date().toISOString() })
      .eq("id", campaignId);

    console.log(`Campaign ${campaignId} sent: ${successCount} successful, ${failureCount} failed`);

    return new Response(
      JSON.stringify({
        message: "Campaign sent successfully",
        campaignId,
        total: subscribers.length,
        successful: successCount,
        failed: failureCount,
        details: results
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-campaign-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
