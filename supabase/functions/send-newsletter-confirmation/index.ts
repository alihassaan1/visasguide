import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import {
  SITE, BORDER, FONT, MUTED, button, emailShell, esc, eyebrow, facebookCard, firstName, heading, paragraph, stack, unsubscribeUrlFor,
} from "../_shared/emailLayout.ts";
import { loadFacebook } from "../_shared/emailSettings.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NewsletterConfirmationRequest {
  name: string;
  email: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const step = (n: number, text: string, href: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${BORDER};border-radius:12px;"><tr>
<td width="32" style="padding:12px 0 12px 14px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="32" height="32" align="center" bgcolor="#eaf1ff" style="width:32px;height:32px;border-radius:8px;font-family:${FONT};font-size:15px;font-weight:800;color:#1458ff;">${n}</td></tr></table></td>
<td style="padding:12px 14px;font-family:${FONT};font-size:14.5px;font-weight:600;"><a href="${href}" style="color:#0f1f3d;text-decoration:none;">${esc(text)}</a></td></tr></table>`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email }: NewsletterConfirmationRequest = await req.json();
    if (!email || !EMAIL_RE.test(email) || email.length > 255) {
      return new Response(JSON.stringify({ error: "Invalid email address" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const fb = await loadFacebook();
    const body = stack([
      eyebrow("Welcome") + `<div style="height:6px"></div>` + heading(`You are subscribed, ${firstName(name)}`),
      paragraph("Thanks for joining. About once a week we send the visa rule changes that matter and one featured guide. No spam, and you can leave any time."),
      stack([
        step(1, "Browse all country guides", `${SITE}/countries`),
        step(2, "Check visa requirements for your passport", `${SITE}/visa-search`),
        step(3, "Read the latest policy updates", `${SITE}/policy-updates`),
      ], 10),
      button(SITE, "Explore visas.guide"),
      facebookCard(fb.url, fb.followers),
    ]);

    const emailResponse = await resend.emails.send({
      from: "Visas Guide <info@visas.guide>",
      to: [email],
      subject: "Welcome to the Visas.Guide newsletter",
      html: emailShell({
        label: "Welcome",
        preheader: "You are subscribed. Here is what to expect.",
        body,
        unsubscribeUrl: unsubscribeUrlFor(email),
        reason: "You are receiving this because you subscribed to the Visas.Guide newsletter.",
      }),
      headers: { "List-Unsubscribe": `<${unsubscribeUrlFor(email)}>` },
    });

    console.log("Newsletter confirmation email sent:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-newsletter-confirmation:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
