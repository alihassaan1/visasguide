import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { CountryCombobox } from "@/components/CountryCombobox";

const TYPE_LABEL: Record<string, { label: string; className: string }> = {
  visa_free: { label: "Visa free", className: "bg-emerald-100 text-emerald-800" },
  visa_on_arrival: { label: "Visa on arrival", className: "bg-sky-100 text-sky-800" },
  e_visa: { label: "e-Visa", className: "bg-violet-100 text-violet-800" },
  visa_required: { label: "Visa required", className: "bg-amber-100 text-amber-800" },
};

const formatDate = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const HeroSection = () => {
  const { data: countries = [] } = useCountries();
  const [fromCountry, setFromCountry] = useState(() => countries.find((c) => c.code === "US")?.id || "");
  const [toCountry, setToCountry] = useState(() => countries.find((c) => c.code === "TH")?.id || "");

  // Default to an example route once the country list is available.
  useEffect(() => {
    if (!countries.length) return;
    setFromCountry((v) => v || countries.find((c) => c.code === "US")?.id || "");
    setToCountry((v) => v || countries.find((c) => c.code === "TH")?.id || "");
  }, [countries]);

  const from = countries.find((c) => c.id === fromCountry);
  const to = countries.find((c) => c.id === toCountry);
  const samePlace = !!fromCountry && fromCountry === toCountry;

  const { data: result, isPending } = useQuery({
    queryKey: ["home-live-check", fromCountry, toCountry],
    enabled: !!fromCountry && !!toCountry && !samePlace,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("visa_requirements")
        .select("requirement_type, max_stay_days, last_updated")
        .eq("from_country_id", fromCountry)
        .eq("to_country_id", toCountry)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const type = result ? TYPE_LABEL[result.requirement_type] : undefined;
  const updated = formatDate(result?.last_updated);
  const guideHref = from && to ? `/visa-requirements/${from.slug}-to-${to.slug}` : "/countries";

  return (
    <section className="relative overflow-hidden bg-[#0b1b2e] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)]"
      />
      <div className="container mx-auto px-4 relative z-10 py-10 md:py-14 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div>
            <p className="text-xs md:text-sm font-bold tracking-[0.18em] text-teal-300 uppercase">
              {countries.length || 197} countries. One answer.
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.05] tracking-tight">
              Know the entry rule{" "}
              <span className="text-transparent bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text">
                before you book
              </span>
            </h1>
            <p className="mt-4 text-base md:text-lg text-slate-300 max-w-xl">
              Pick your passport and destination. We show the visa type and the stay limit, with links to the
              official guide for each route.
            </p>

            <div className="mt-6 bg-white rounded-2xl p-4 shadow-2xl text-foreground max-w-xl">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1 min-w-0">
                  <CountryCombobox
                    countries={countries}
                    value={fromCountry}
                    onValueChange={setFromCountry}
                    label="From"
                    placeholder="Your passport"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <CountryCombobox
                    countries={countries}
                    value={toCountry}
                    onValueChange={setToCountry}
                    label="To"
                    placeholder="Destination"
                  />
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                The result updates as you choose. Rules change often, so check the date on the full guide.
              </p>
            </div>
          </div>

          <div className="bg-white text-foreground rounded-3xl p-6 md:p-8 shadow-2xl" aria-live="polite">
            <p className="text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
              {from && to ? "Your result" : "Pick a route"}
            </p>
            <h2 className="mt-2 text-2xl md:text-3xl font-extrabold tracking-tight">
              {from && to ? `${from.name} to ${to.name}` : "Choose your passport and destination"}
            </h2>

            {samePlace && (
              <p className="mt-4 text-muted-foreground">Choose a destination that differs from your passport.</p>
            )}

            {!samePlace && !!from && !!to && isPending && (
              <div className="mt-5 space-y-3 animate-pulse" aria-hidden="true">
                <div className="h-8 w-32 rounded-full bg-muted" />
                <div className="h-20 rounded-2xl bg-muted" />
              </div>
            )}

            {!samePlace && !isPending && from && to && !result && (
              <p className="mt-4 text-muted-foreground">
                We do not have a rule stored for this route yet. Open the guide to see what we have.
              </p>
            )}

            {!samePlace && !isPending && result && (
              <>
                {type && (
                  <span className={`mt-4 inline-block rounded-full px-4 py-1.5 text-sm font-bold ${type.className}`}>
                    {type.label}
                  </span>
                )}
                <div className="mt-5 grid sm:grid-cols-2 gap-3">
                  {result.max_stay_days ? (
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Stay allowed</div>
                      <div className="mt-1 text-2xl md:text-3xl font-extrabold">{result.max_stay_days} days</div>
                    </div>
                  ) : null}
                  {updated ? (
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Last updated</div>
                      <div className="mt-1 text-2xl md:text-3xl font-extrabold">{updated}</div>
                    </div>
                  ) : null}
                </div>
              </>
            )}

            <Link
              to={guideHref}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 transition-colors px-5 py-3 font-bold text-white"
            >
              Open the full guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
