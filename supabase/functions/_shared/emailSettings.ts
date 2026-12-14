import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { parseFollowers } from "./emailLayout.ts";

/** Reads the Facebook page URL and optional follower count from site_settings. */
export async function loadFacebook(): Promise<{ url: string; followers: number | null }> {
  const fallback = { url: "https://facebook.com/visasguide", followers: null as number | null };
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data } = await sb
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", ["social_links", "facebook_followers"]);
    let url = fallback.url;
    let followers: number | null = null;
    for (const row of data || []) {
      let v: any = row.setting_value;
      if (typeof v === "string") { try { v = JSON.parse(v); } catch { /* plain string */ } }
      if (row.setting_key === "social_links" && v?.facebook) {
        url = /^https?:\/\//.test(v.facebook) ? v.facebook : `https://${v.facebook}`;
      }
      if (row.setting_key === "facebook_followers") followers = parseFollowers(v?.count ?? v);
    }
    return { url, followers };
  } catch {
    return fallback;
  }
}
