import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { CountryCombobox } from "@/components/CountryCombobox";
import Header from "@/components/Header";

const TYPE_LABEL: Record<string, { label: string; className: string }> = {
  visa_free: { label: "Visa free", className: "bg-[#d9f7ee] text-[#0b6b52]" },
  visa_on_arrival: { label: "Visa on arrival", className: "bg-[#fdf1cf] text-[#7a5200]" },
  e_visa: { label: "e-Visa", className: "bg-[#fdf1cf] text-[#7a5200]" },
  visa_required: { label: "Visa required", className: "bg-[#fde2e2] text-[#8f2323]" },
};

const formatDate = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const HeroSection = () => {
  const { data: countries = [] } = useCountries();
  const [fromCountry, setFromCountryRaw] = useState(() => countries.find((c) => c.code === "US")?.id || "");
  const [toCountry, setToCountryRaw] = useState(() => countries.find((c) => c.code === "TH")?.id || "");
  // The first paint is an example route (United States to Thailand). Once the visitor picks, it is their result.
  const [touched, setTouched] = useState(false);
  const setFromCountry = (v: string) => { setTouched(true); setFromCountryRaw(v); };
  const setToCountry = (v: string) => { setTouched(true); setToCountryRaw(v); };

  // Default to an example route once the country list is available.
  useEffect(() => {
    if (!countries.length) return;
    setFromCountryRaw((v) => v || countries.find((c) => c.code === "US")?.id || "");
    setToCountryRaw((v) => v || countries.find((c) => c.code === "TH")?.id || "");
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
  const guideHref = from && to && !samePlace ? `/visa-requirements/${from.slug}-to-${to.slug}` : "/countries";

  return (
    <section className="bg-[#0b1b2e] bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
      <Header variant="dark" />
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 pt-8 pb-10 md:pt-16 md:pb-[72px] flex flex-wrap items-center justify-between gap-12">
        <div className="flex flex-col gap-6 flex-[1_1_560px] max-w-[660px] min-w-0">
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4] uppercase">
            {countries.length || 197} countries. One answer.
          </div>
          <h1 className="m-0 text-[36px] sm:text-[46px] lg:text-[58px] leading-[1.08] font-extrabold tracking-[-1px] lg:tracking-[-1.5px]">
            Know the entry rule
            <br />
            before you <span className="text-[#5eead4]">book</span>
          </h1>
          <p className="m-0 text-[17px] md:text-[19px] leading-[1.55] text-[#c3d0e4] max-w-[540px]">
            Pick your passport and destination. We show the visa type, the stay limit and the steps, with a link to
            the full guide for each route.
          </p>
          <div className="bg-white rounded-[18px] p-3.5 flex flex-wrap items-end gap-3 shadow-[0_18px_50px_rgba(0,0,0,.3)] text-foreground">
            <div className="flex-[1_1_180px] min-w-0">
              <CountryCombobox
                countries={countries}
                value={fromCountry}
                onValueChange={setFromCountry}
                label="From"
                placeholder="Your passport"
              />
            </div>
            <div className="flex-[1_1_180px] min-w-0">
              <CountryCombobox
                countries={countries}
                value={toCountry}
                onValueChange={setToCountry}
                label="To"
                placeholder="Destination"
              />
            </div>
            <Link
              to={guideHref}
              className="h-[52px] w-full sm:w-auto px-7 inline-flex items-center justify-center rounded-xl bg-[#1458ff] hover:bg-[#0f47d1] transition-colors text-white text-base font-bold"
            >
              Check visa
            </Link>
          </div>
          <div className="text-sm text-[#9fb2cc]">
            Rules change often. Each page shows when it was last updated.
          </div>
        </div>

        <div
          className="flex-[0_1_440px] w-full md:w-auto min-w-0 bg-white text-[#0f1f3d] rounded-[22px] p-6 md:p-[30px] shadow-[0_30px_70px_rgba(0,0,0,.35)] box-border"
          aria-live="polite"
        >
          <div className="text-xs font-bold tracking-[1.5px] text-[#5b6b85] uppercase">
            {touched ? "Your result" : "Example result"}
          </div>
          <div className="mt-3 text-[26px] font-extrabold tracking-[-0.5px] leading-tight">
            {from && to ? `${from.name} to ${to.name}` : "Choose your passport and destination"}
          </div>

          {samePlace && (
            <p className="mt-4 text-[#4a5a75]">Choose a destination that differs from your passport.</p>
          )}

          {!samePlace && !!from && !!to && isPending && (
            <div className="mt-4 space-y-3 animate-pulse" aria-hidden="true">
              <div className="h-9 w-32 rounded-full bg-slate-100" />
              <div className="h-24 rounded-[14px] bg-slate-100" />
            </div>
          )}

          {!samePlace && !isPending && from && to && !result && (
            <p className="mt-4 text-[#4a5a75]">
              We do not have a rule stored for this route yet. Open the guide to see what we have.
            </p>
          )}

          {!samePlace && !isPending && result && (
            <>
              {type && (
                <div className={`mt-4 inline-block px-4 py-2 rounded-full text-[15px] font-bold ${type.className}`}>
                  {type.label}
                </div>
              )}
              {(result.max_stay_days || updated) && (
                <div className="mt-[18px] grid grid-cols-2 gap-3.5">
                  {result.max_stay_days ? (
                    <div className="bg-[#f4f8ff] rounded-[14px] p-4">
                      <div className="text-[13px] text-[#5b6b85] font-semibold">Stay allowed</div>
                      <div className="mt-1 text-[24px] md:text-[28px] font-extrabold">{result.max_stay_days} days</div>
                    </div>
                  ) : null}
                  {updated ? (
                    <div className="bg-[#f4f8ff] rounded-[14px] p-4">
                      <div className="text-[13px] text-[#5b6b85] font-semibold">Last updated</div>
                      <div className="mt-1 text-[20px] md:text-[24px] font-extrabold leading-tight">{updated}</div>
                    </div>
                  ) : null}
                </div>
              )}
            </>
          )}

          <div className="mt-4 text-sm leading-normal text-[#4a5a75]">
            Rules change often.{" "}
            <Link to={guideHref} className="font-bold text-[#1458ff] hover:underline">
              Open the full guide
            </Link>{" "}
            for the details we hold on this route.
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
