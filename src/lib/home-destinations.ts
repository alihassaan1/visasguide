/** Destinations shown on the home page cards. Counts are read live from the database. */
export const HOME_DESTINATION_SLUGS = [
  "united-arab-emirates",
  "thailand",
  "malaysia",
  "singapore",
  "france",
  "japan",
] as const;

export type DestinationCounts = { free: number; alt: number; required: number };

/**
 * Inbound counts for one destination: visa free, e-visa or visa on arrival, and visa required.
 * Head-only count queries, so no rows are transferred.
 */
export async function fetchDestinationCounts(sb: any, toCountryId: string): Promise<DestinationCounts | null> {
  const count = (types: string[]) =>
    sb
      .from("visa_requirements")
      .select("id", { count: "exact", head: true })
      .eq("to_country_id", toCountryId)
      .in("requirement_type", types);
  const [free, alt, required] = await Promise.all([
    count(["visa_free"]),
    count(["e_visa", "visa_on_arrival"]),
    count(["visa_required"]),
  ]);
  if (free.error || alt.error || required.error) return null;
  return { free: free.count ?? 0, alt: alt.count ?? 0, required: required.count ?? 0 };
}
