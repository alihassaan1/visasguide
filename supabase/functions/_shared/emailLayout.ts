// Shared, email-client-safe layout (tables + inline styles) for every Visas.Guide email.
// Matches the site design: navy #0b1b2e header, blue #1458ff buttons, rounded cards.

export const SITE = "https://visas.guide";
export const NAVY = "#0b1b2e";
export const BLUE = "#1458ff";
export const MUTED = "#4a5a75";
export const BORDER = "#e1e8f3";
export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function firstName(name?: string | null): string {
  const n = (name || "").trim().split(/\s+/)[0];
  return n || "there";
}

export function button(href: string, text: string, bg = BLUE, color = "#ffffff"): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${bg}" style="border-radius:10px;"><a href="${esc(href)}" style="display:inline-block;padding:13px 22px;font-family:${FONT};font-size:15px;font-weight:700;color:${color};text-decoration:none;border-radius:10px;">${esc(text)}</a></td></tr></table>`;
}

export function eyebrow(text: string, color = BLUE): string {
  return `<div style="font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.6px;color:${color};text-transform:uppercase;">${esc(text)}</div>`;
}

export function heading(text: string, size = 28): string {
  return `<div style="font-family:${FONT};font-size:${size}px;line-height:1.2;font-weight:800;letter-spacing:-0.6px;color:#0f1f3d;">${esc(text)}</div>`;
}

export function paragraph(text: string, color = MUTED): string {
  return `<p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:${color};">${esc(text)}</p>`;
}

export function card(inner: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${BORDER};border-radius:14px;"><tr><td style="padding:16px 18px;">${inner}</td></tr></table>`;
}

/** Facebook follower card. `followers` is only shown when it is a positive number. */
export function facebookCard(facebookUrl: string, followers?: number | null): string {
  const count =
    followers && followers > 0
      ? ` &middot; <span style="color:#5eead4;">${followers.toLocaleString("en-US")} followers</span>`
      : "";
  const display = facebookUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${NAVY}" style="background:${NAVY};border-radius:18px;"><tr><td style="padding:26px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="44" valign="middle" style="width:44px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="44" height="44" style="width:44px;height:44px;"><tr><td width="44" height="44" bgcolor="#1877f2" align="center" valign="middle" style="width:44px;height:44px;border-radius:22px;font-family:Arial,Helvetica,sans-serif;font-size:28px;font-weight:800;color:#ffffff;line-height:44px;">f</td></tr></table></td>
<td style="padding-left:14px;font-family:${FONT};"><div style="font-size:17px;font-weight:800;color:#ffffff;">Get visa alerts on Facebook</div><div style="font-size:13px;color:#9fb2cc;margin-top:2px;">${esc(display)}${count}</div></td>
</tr></table>
<p style="margin:16px 0 18px;font-family:${FONT};font-size:15px;line-height:1.6;color:#c3d0e4;">Rules change between newsletters. Follow us for quick updates the day they are announced, plus short guides you can share with friends who are travelling.</p>
${button(facebookUrl, "Follow on Facebook", "#1877f2")}
</td></tr></table>`;
}

export interface ShellOptions {
  /** Small grey text at the top right of the header, e.g. "Weekly" */
  label: string;
  /** Hidden inbox preview text */
  preheader?: string;
  /** Inner HTML placed in the white body area */
  body: string;
  /** Per-recipient unsubscribe URL. Omit for transactional emails. */
  unsubscribeUrl?: string;
  /** Extra HTML appended after the card (e.g. tracking pixel) */
  trailer?: string;
  /** Footer line explaining why they got this email */
  reason?: string;
}

export function emailShell(o: ShellOptions): string {
  const reason = o.reason ?? "You are receiving this because you subscribed at visas.guide.";
  const links = [
    o.unsubscribeUrl ? `<a href="${esc(o.unsubscribeUrl)}" style="color:${BLUE};font-weight:600;text-decoration:none;">Unsubscribe</a>` : "",
    `<a href="${SITE}/contact" style="color:${BLUE};font-weight:600;text-decoration:none;">Contact</a>`,
    `<a href="${SITE}/privacy-policy" style="color:${BLUE};font-weight:600;text-decoration:none;">Privacy</a>`,
  ].filter(Boolean).join(" &middot; ");
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="x-apple-disable-message-reformatting"><title>Visas.Guide</title>
<style>@media only screen and (max-width:620px){.wrap{width:100%!important}.pad{padding:22px!important}}</style></head>
<body style="margin:0;padding:0;background:#eef3fb;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.preheader || "")}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef3fb"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border:1px solid ${BORDER};border-radius:16px;">
<tr><td bgcolor="${NAVY}" class="pad" style="background:${NAVY};padding:26px 32px;border-radius:16px 16px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-family:${FONT};"><a href="${SITE}" style="text-decoration:none;"><img src="${SITE}/icon-192.png" width="34" height="34" alt="" style="vertical-align:middle;border:0;border-radius:8px;"> <span style="font-size:22px;font-weight:700;letter-spacing:-0.4px;color:#ffffff;vertical-align:middle;margin-left:6px;">visas<span style="color:#60a5fa;">.guide</span></span></a></td>
<td align="right" style="font-family:${FONT};font-size:12px;color:#9fb2cc;">${esc(o.label)}</td>
</tr></table></td></tr>
<tr><td class="pad" style="padding:32px;">${o.body}</td></tr>
<tr><td bgcolor="#f4f8ff" class="pad" align="center" style="background:#f4f8ff;padding:24px 32px;border-radius:0 0 16px 16px;font-family:${FONT};font-size:12.5px;line-height:1.7;color:${MUTED};">
${esc(reason)}<br>${links}<br>iMake LLC, 5900 Balcones Drive STE 100, Austin, TX 78731, USA<br>Visas.Guide is an independent information site, not a government agency.
</td></tr></table>
${o.trailer || ""}
</td></tr></table></body></html>`;
}

export function stack(parts: string[], gap = 22): string {
  return parts
    .map((p, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td${i ? ` style="padding-top:${gap}px;"` : ""}>${p}</td></tr></table>`)
    .join("");
}

export function unsubscribeUrlFor(email: string): string {
  return `${SITE}/unsubscribe?email=${encodeURIComponent(email)}`;
}

export function parseFollowers(v: unknown): number | null {
  const n = typeof v === "number" ? v : parseInt(String(v ?? "").replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}
