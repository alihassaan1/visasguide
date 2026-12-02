export type MoreRoutes = { others: string[]; places: string[] };

type Country = { id: string; passport_rank: number | null; annual_tourists: number | null };

/**
 * Related routes for a route page, picked only from routes that exist in visa_requirements:
 * - others: strong passports travelling to the same destination (country ids)
 * - places: popular destinations for the same passport (country ids)
 */
export async function fetchMoreRoutes(sb: any, countries: Country[], fromId: string, toId: string): Promise<MoreRoutes> {
  const passports = countries
    .filter((c) => c.passport_rank != null && c.id !== fromId && c.id !== toId)
    .sort((a, b) => (a.passport_rank as number) - (b.passport_rank as number))
    .slice(0, 40)
    .map((c) => c.id);
  const destinations = countries
    .filter((c) => c.annual_tourists != null && c.id !== fromId && c.id !== toId)
    .sort((a, b) => (b.annual_tourists as number) - (a.annual_tourists as number))
    .slice(0, 30)
    .map((c) => c.id);

  const [o, p] = await Promise.all([
    passports.length
      ? sb.from("visa_requirements").select("from_country_id").eq("to_country_id", toId).in("from_country_id", passports).limit(6)
      : Promise.resolve({ data: [] }),
    destinations.length
      ? sb.from("visa_requirements").select("to_country_id").eq("from_country_id", fromId).in("to_country_id", destinations).limit(6)
      : Promise.resolve({ data: [] }),
  ]);
  return {
    others: ((o.data || []) as { from_country_id: string }[]).map((r) => r.from_country_id),
    places: ((p.data || []) as { to_country_id: string }[]).map((r) => r.to_country_id),
  };
}
