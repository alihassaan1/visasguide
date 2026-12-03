import { getCountryHeroImage } from "@/lib/country-hero-images";

type CountryLite = { id: string; slug: string; name: string };

const sized = (url: string, w: number, h: number) =>
  url.includes("images.unsplash.com") ? url.replace(/w=\d+&h=\d+/, `w=${w}&h=${h}`).replace(/w=1200(?!&h)/, `w=${w}`) : url;

/**
 * Photo for a guide or post: its own image if it has a usable one, otherwise the photo of the
 * country it is about (matched by country id, then by the longest country name in the title).
 * Returns null when nothing matches, so the caller can show a plain placeholder.
 */
export function guidePhoto(
  item: { title: string; featured_image_url?: string | null; country_id?: string | null },
  countries: CountryLite[],
  w = 600,
  h = 300,
): string | null {
  const own = item.featured_image_url;
  if (own && /^(https:\/\/|\/)/.test(own)) return sized(own, w, h);
  let match: CountryLite | undefined = item.country_id ? countries.find((c) => c.id === item.country_id) : undefined;
  if (!match) {
    const t = item.title.toLowerCase();
    for (const c of countries) {
      const n = c.name.toLowerCase();
      if (t.includes(n) && (!match || n.length > match.name.length)) match = c;
    }
  }
  if (!match && /\b(etias|schengen)\b/i.test(item.title)) return sized(getCountryHeroImage("france"), w, h);
  return match ? sized(getCountryHeroImage(match.slug), w, h) : null;
}
