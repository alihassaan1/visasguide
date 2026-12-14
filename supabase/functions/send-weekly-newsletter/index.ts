import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "npm:resend@2.0.0";
import { requireAdmin } from "../_shared/adminAuth.ts";
import {
  SITE, BORDER, BLUE, FONT, MUTED, button, card, emailShell, esc, eyebrow, facebookCard, firstName, heading, paragraph, stack, unsubscribeUrlFor,
} from "../_shared/emailLayout.ts";
import { loadFacebook } from "../_shared/emailSettings.ts";

// Weekly digest. Triggered by pg_cron (header x-cron-secret) or by an admin (test / manual).
// Body options: { test_to?: string, force?: boolean }
const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...corsHeaders } });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = 86400_000;

const change = (title: string, summary: string | null, href: string) =>
  card(`<div style="font-family:${FONT};font-size:15px;font-weight:700;line-height:1.35;color:#0f1f3d;">${esc(title)}</div>${
    summary ? `<div style="font-family:${FONT};font-size:14px;line-height:1.55;color:${MUTED};margin-top:3px;">${esc(summary.slice(0, 220))}</div>` : ""
  }<div style="font-family:${FONT};font-size:13px;font-weight:700;margin-top:6px;"><a href="${esc(href)}" style="color:${BLUE};text-decoration:none;">Read more &rarr;</a></div>`);

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Auth: shared cron secret stored in a locked table (service role only), otherwise an authenticated admin.
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const provided = req.headers.get("x-cron-secret");
  let viaCron = false;
  if (provided) {
    const { data: row } = await sb.from("newsletter_cron_secret").select("secret").limit(1).maybeSingle();
    viaCron = !!row?.secret && row.secret === provided;
  }
  if (!viaCron) {
    const unauth = await requireAdmin(req, corsHeaders);
    if (unauth) return unauth;
  }

  try {
    const opts = await req.json().catch(() => ({}));
    const testTo: string | undefined = opts?.test_to;
    const force = !!opts?.force;
    if (testTo && !EMAIL_RE.test(testTo)) return json({ error: "Invalid test_to" }, 400);

    const now = new Date();
    const since14 = new Date(now.getTime() - 14 * DAY).toISOString();

    // Once per week unless forced or testing.
    if (!testTo && !force) {
      const { data: recent } = await sb
        .from("email_campaigns")
        .select("id")
        .like("subject", "Visas.Guide Weekly%")
        .gte("created_at", new Date(now.getTime() - 5 * DAY).toISOString())
        .limit(1);
      if (recent && recent.length) return json({ skipped: "already sent this week" });
    }

    // Content
    const [{ data: changes }, { data: news }, { data: guides }, { data: past }] = await Promise.all([
      sb.from("visa_policy_changes").select("title, summary").eq("is_published", true).gte("published_at", since14).order("published_at", { ascending: false }).limit(5),
      sb.from("news_articles").select("title, excerpt").eq("status", "published").gte("published_at", since14).order("published_at", { ascending: false }).limit(3),
      sb.from("guides").select("title, slug, excerpt, guide_type, read_time_minutes").not("published_at", "is", null).lte("published_at", now.toISOString()).order("published_at", { ascending: false }).limit(25),
      sb.from("email_campaigns").select("content").like("subject", "Visas.Guide Weekly%").order("created_at", { ascending: false }).limit(10),
    ]);
    const pastHtml = (past || []).map((r: any) => r.content || "").join(" ");
    const featured = (guides || []).find((g: any) => !pastHtml.includes(`/guides/${g.slug}`));

    const hasChanges = !!changes?.length;
    const hasNews = !!news?.length;
    if (!hasChanges && !hasNews && !featured && !testTo) return json({ skipped: "nothing new to send" });

    const fb = await loadFacebook();
    const issueDate = now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const subject = `Visas.Guide Weekly: ${
      hasChanges ? "visa changes worth knowing about" : featured ? featured.title : "this week on Visas.Guide"
    }`.slice(0, 120);

    const sections: string[] = [];
    sections.push(
      eyebrow("This week") + `<div style="height:6px"></div>` + heading(hasChanges ? "Visa changes worth knowing about" : "Your weekly visa briefing", 30),
    );
    sections.push(paragraph("Hi [name], here is what is new on Visas.Guide this week."));
    if (hasChanges) {
      sections.push(stack(changes!.map((c: any) => change(c.title, c.summary, `${SITE}/policy-updates`)), 12));
    }
    if (hasNews) {
      sections.push(
        eyebrow("Latest news") + `<div style="height:8px"></div>` +
        stack(news!.map((n: any) => change(n.title, n.excerpt, `${SITE}/news`)), 12),
      );
    }
    if (featured) {
      sections.push(
        card(
          eyebrow("Featured guide") +
          `<div style="font-family:${FONT};font-size:19px;font-weight:800;line-height:1.3;margin:6px 0 ${featured.excerpt ? "6" : "14"}px;color:#0f1f3d;">${esc(featured.title)}</div>` +
          (featured.excerpt ? `<div style="font-family:${FONT};font-size:14px;line-height:1.55;color:${MUTED};margin-bottom:14px;">${esc(String(featured.excerpt).slice(0, 200))}</div>` : "") +
          button(`${SITE}/guides/${featured.slug}`, "Read the guide"),
        ),
      );
    }
    sections.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f8ff" style="background:#f4f8ff;border-radius:16px;"><tr><td style="padding:20px;"><div style="font-family:${FONT};font-size:17px;font-weight:800;color:#0f1f3d;">Check your own passport</div><div style="font-family:${FONT};font-size:14px;color:${MUTED};margin:4px 0 14px;line-height:1.5;">Pick where you are from and where you are going.</div>${button(`${SITE}/visa-search`, "Open Visa Checker", "#0b1b2e")}</td></tr></table>`,
    );
    sections.push(facebookCard(fb.url, fb.followers));
    const bodyTemplate = stack(sections);

    // Recipients
    let recipients: { email: string; name: string | null }[];
    if (testTo) {
      recipients = [{ email: testTo, name: "there" }];
    } else {
      const { data: subs, error } = await sb.from("newsletter_subscribers").select("email, name").eq("is_active", true);
      if (error) throw error;
      recipients = subs || [];
    }
    if (!recipients.length) return json({ skipped: "no active subscribers" });

    let campaignId = "test";
    if (!testTo) {
      const { data: camp, error: cErr } = await sb
        .from("email_campaigns")
        .insert({ subject, content: bodyTemplate, sent_count: 0, opened_count: 0, clicked_count: 0 })
        .select("id")
        .single();
      if (cErr) throw cErr;
      campaignId = camp.id;
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const addUtm = (html: string) =>
      html.replace(/href="(https?:\/\/(?:www\.)?visas\.guide[^"]*)"/gi, (_m, url) => {
        const sep = url.includes("?") ? "&" : "?";
        return `href="${url}${sep}utm_source=newsletter&utm_medium=email&utm_campaign=${campaignId}"`;
      });

    let ok = 0, failed = 0;
    for (let i = 0; i < recipients.length; i += 10) {
      const batch = recipients.slice(i, i + 10);
      const results = await Promise.all(batch.map(async (r) => {
        try {
          const body = addUtm(bodyTemplate.replace(/\[name\]/g, esc(firstName(r.name))));
          const pixel = `${supabaseUrl}/functions/v1/track-email-open?cid=${campaignId}&email=${encodeURIComponent(r.email)}`;
          await resend.emails.send({
            from: "Visas Guide <info@visas.guide>",
            to: [r.email],
            subject: testTo ? `[TEST] ${subject}` : subject,
            html: emailShell({
              label: `Weekly · ${issueDate}`,
              preheader: hasChanges ? "Visa changes and one featured guide." : "One featured guide and what is new on Visas.Guide.",
              body,
              unsubscribeUrl: unsubscribeUrlFor(r.email),
              reason: "You are receiving this because you subscribed to the Visas.Guide newsletter.",
              trailer: testTo ? "" : `<img src="${pixel}" width="1" height="1" alt="" style="display:none;" />`,
            }),
            headers: { "List-Unsubscribe": `<${unsubscribeUrlFor(r.email)}>` },
          });
          return true;
        } catch (e) {
          console.error("send failed", r.email, (e as Error).message);
          return false;
        }
      }));
      ok += results.filter(Boolean).length;
      failed += results.filter((x) => !x).length;
      if (i + 10 < recipients.length) await new Promise((res) => setTimeout(res, 1100));
    }

    if (!testTo) {
      await sb.from("email_campaigns").update({ sent_count: ok, sent_at: new Date().toISOString() }).eq("id", campaignId);
    }
    return json({ message: testTo ? "Test sent" : "Weekly newsletter sent", campaignId, successful: ok, failed });
  } catch (error: any) {
    console.error("send-weekly-newsletter error:", error);
    return json({ error: error.message }, 500);
  }
};

serve(handler);
