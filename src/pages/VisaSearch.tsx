import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { CountryCombobox } from "@/components/CountryCombobox";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Link } from "@/lib/router-compat";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";

const TYPE_LABEL: Record<string, { label: string; className: string }> = {
  visa_free: { label: "Visa free", className: "bg-[#d9f7ee] text-[#0b6b52]" },
  visa_on_arrival: { label: "Visa on arrival", className: "bg-[#fdf1cf] text-[#7a5200]" },
  e_visa: { label: "e-Visa", className: "bg-[#fdf1cf] text-[#7a5200]" },
  visa_required: { label: "Visa required", className: "bg-[#fde2e2] text-[#8f2323]" },
};

// Routes to try. Only the ones that exist in the data are shown.
const ROUTES_TO_TRY: [string, string][] = [
  ["pakistan", "united-arab-emirates"], ["india", "united-arab-emirates"], ["nigeria", "united-kingdom"],
  ["philippines", "japan"], ["pakistan", "turkey"], ["india", "thailand"],
  ["united-states", "thailand"], ["united-kingdom", "spain"], ["australia", "new-zealand"],
  ["china", "japan"], ["united-states", "united-kingdom"], ["canada", "mexico"],
];

const formatDate = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const VisaSearch = () => {
  const { data: countries = [] } = useCountries();
  const [fromId, setFromRaw] = useState("");
  const [toId, setToRaw] = useState("");
  // The first view is an example route. Once the visitor picks, it is their result.
  const [touched, setTouched] = useState(false);
  const setFrom = (v: string) => { setTouched(true); setFromRaw(v); };
  const setTo = (v: string) => { setTouched(true); setToRaw(v); };

  useEffect(() => {
    if (!countries.length) return;
    setFromRaw((v) => v || countries.find((c) => c.code === "US")?.id || "");
    setToRaw((v) => v || countries.find((c) => c.code === "TH")?.id || "");
  }, [countries]);

  const from = countries.find((c) => c.id === fromId);
  const to = countries.find((c) => c.id === toId);
  const same = !!fromId && fromId === toId;

  const { data: result, isPending } = useQuery({
    queryKey: ["home-live-check", fromId, toId],
    enabled: !!fromId && !!toId && !same,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("visa_requirements")
        .select("requirement_type, max_stay_days, last_updated")
        .eq("from_country_id", fromId)
        .eq("to_country_id", toId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const type = result ? TYPE_LABEL[result.requirement_type] : undefined;
  const updated = formatDate(result?.last_updated);
  const guideHref = from && to && !same ? `/visa-requirements/${from.slug}-to-${to.slug}` : "/countries";

  const pairs = ROUTES_TO_TRY.map(([a, b]) => ({
    a: countries.find((c) => c.slug === a),
    b: countries.find((c) => c.slug === b),
  })).filter((p) => p.a && p.b) as { a: (typeof countries)[number]; b: (typeof countries)[number] }[];

  const { data: existing = [] } = useQuery({
    queryKey: ["visa-checker-routes", pairs.map((p) => p.a.id + p.b.id).join(",")],
    enabled: pairs.length > 0,
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const filter = pairs.map((p) => `and(from_country_id.eq.${p.a.id},to_country_id.eq.${p.b.id})`).join(",");
      const { data } = await supabase.from("visa_requirements").select("from_country_id, to_country_id").or(filter);
      return (data || []).map((r: any) => r.from_country_id + r.to_country_id);
    },
  });
  const routesToShow = pairs.filter((p) => existing.includes(p.a.id + p.b.id));

  return (
    <div className="min-h-screen bg-white text-[#0f1f3d]">
      <SEOHead
        title="Visa Checker: Visa Requirements for Any Passport | Visas.Guide"
        description="Choose your passport and destination to see the visa type, the stay limit and when the rule was last updated, with a link to the full guide for the route."
        keywords={["visa checker", "visa requirements by passport", "do I need a visa", "visa free countries", "visa requirements"]}
        canonical="https://visas.guide/visa-search"
      />

      <section className="bg-[#0b1b2e] bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-5 px-4 pb-12 pt-10 text-center md:gap-[22px] md:px-6 md:pb-16 md:pt-14">
          <div className="text-sm font-bold uppercase tracking-[2px] text-[#5eead4]">Visa checker</div>
          <h1 className="m-0 max-w-[820px] text-[34px] font-extrabold leading-[1.1] tracking-[-1px] sm:text-[44px] md:text-[52px] md:tracking-[-1.5px]">
            Check visa requirements for any passport
          </h1>
          <p className="m-0 max-w-[620px] text-[17px] leading-[1.55] text-[#c3d0e4] md:text-[19px]">
            Choose your passport and where you are going. You get the answer on this page, with a link to the full guide.
          </p>
          <div className="flex w-full max-w-[860px] flex-wrap items-end gap-3 rounded-[18px] bg-white p-3.5 text-left text-foreground shadow-[0_18px_50px_rgba(0,0,0,.3)]">
            <div className="min-w-0 flex-[1_1_200px]">
              <CountryCombobox countries={countries} value={fromId} onValueChange={setFrom} label="My passport" placeholder="Your passport" />
            </div>
            <div className="min-w-0 flex-[1_1_200px]">
              <CountryCombobox countries={countries} value={toId} onValueChange={setTo} label="Travelling to" placeholder="Destination" />
            </div>
            <Link
              to={guideHref}
              className="inline-flex h-[52px] w-full items-center justify-center rounded-xl bg-[#1458ff] px-7 text-base font-bold text-white transition-colors hover:bg-[#0f47d1] sm:w-auto"
            >
              Open the guide
            </Link>
          </div>
          <div className="text-sm text-[#9fb2cc]">
            {countries.length || 197} countries. Rules change often, so each result shows when it was last updated.
          </div>
        </div>
      </section>

      <section className="bg-[#f4f8ff] py-10 md:py-14">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-start gap-7 px-4 md:px-6">
          <div className="min-w-0 flex-[2_1_560px] rounded-[22px] border border-[#e1e8f3] bg-white p-6 shadow-[0_12px_30px_rgba(15,31,61,.08)] md:p-8" aria-live="polite">
            <div className="text-xs font-bold uppercase tracking-[1.5px] text-[#5b6b85]">{touched ? "Your result" : "Example result"}</div>
            <h2 className="mb-0 mt-2.5 text-[26px] font-extrabold leading-tight tracking-[-0.8px] md:text-[32px]">
              {from && to ? `${from.name} to ${to.name}` : "Choose your passport and destination"}
            </h2>

            {same && <p className="mt-4 text-[#4a5a75]">Choose a destination that differs from your passport.</p>}

            {!same && !!from && !!to && isPending && (
              <div className="mt-5 animate-pulse space-y-3" aria-hidden="true">
                <div className="h-10 w-36 rounded-full bg-slate-100" />
                <div className="h-24 rounded-[14px] bg-slate-100" />
              </div>
            )}

            {!same && !isPending && from && to && !result && (
              <p className="mt-4 text-[#4a5a75]">We do not have a rule stored for this route yet. Open the guide to see what we have.</p>
            )}

            {!same && !isPending && result && (
              <>
                {type && (
                  <div className={`mt-4 inline-block rounded-full px-[18px] py-2 text-base font-bold ${type.className}`}>{type.label}</div>
                )}
                {(result.max_stay_days || updated) && (
                  <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
                    {result.max_stay_days ? (
                      <div className="rounded-[14px] bg-[#f4f8ff] p-[18px]">
                        <div className="text-[13px] font-semibold text-[#5b6b85]">Stay allowed</div>
                        <div className="mt-1 text-[28px] font-extrabold md:text-[30px]">{result.max_stay_days} days</div>
                      </div>
                    ) : null}
                    {updated ? (
                      <div className="rounded-[14px] bg-[#f4f8ff] p-[18px]">
                        <div className="text-[13px] font-semibold text-[#5b6b85]">Last updated</div>
                        <div className="mt-1 text-[24px] font-extrabold leading-tight md:text-[28px]">{updated}</div>
                      </div>
                    ) : null}
                  </div>
                )}
              </>
            )}

            <p className="mb-0 mt-[18px] text-sm leading-[1.55] text-[#4a5a75]">
              Confirm with the official source before you travel. The full guide for each route shows what we hold on it.
            </p>
            <div className="mt-[22px] flex flex-wrap gap-3">
              <Link to={guideHref} className="rounded-xl bg-[#1458ff] px-6 py-[15px] text-base font-bold text-white transition-colors hover:bg-[#0f47d1]">
                Open the full guide
              </Link>
              {to && (
                <Link to={`/countries/${to.slug}`} className="rounded-xl border border-[#d6deec] bg-white px-6 py-[15px] text-base font-bold hover:bg-slate-50">
                  {to.name} entry guide
                </Link>
              )}
            </div>
          </div>

          <aside className="min-w-0 flex-[1_1_300px] lg:max-w-[340px]">
            <div className="flex flex-col gap-[18px] lg:sticky lg:top-5">
              <div className="rounded-2xl border border-[#e1e8f3] bg-white p-[22px]">
                <div className="mb-1.5 text-[13px] font-bold uppercase tracking-[1.5px] text-[#1458ff]">Keep reading</div>
                {[
                  { to: "/guides", label: "Visa guides" },
                  { to: "/policy-updates", label: "Latest rule changes" },
                  { to: "/passport-index", label: "Passport rankings" },
                  { to: "/countries", label: "All countries" },
                ].map((l) => (
                  <Link key={l.to} to={l.to} className="block border-t border-[#e9eef6] py-3 text-[15px] font-semibold hover:text-[#1458ff]">
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="empty:hidden">
                <AffiliateBannerContainer position="sidebar-right" showLabel />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {routesToShow.length > 0 && (
        <section className="bg-white py-10 md:py-16">
          <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
            <h2 className="m-0 text-[28px] font-extrabold leading-[1.15] tracking-[-0.8px] md:text-[34px]">Routes to try</h2>
            <p className="mb-0 mt-2 text-[17px] text-[#4a5a75]">Tap one to see the answer.</p>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
              {routesToShow.map((p) => (
                <Link
                  key={p.a.id + p.b.id}
                  to={`/visa-requirements/${p.a.slug}-to-${p.b.slug}`}
                  className="flex items-center justify-between gap-2.5 rounded-[14px] border border-[#e1e8f3] bg-white px-[18px] py-4 text-[15px] font-semibold hover:border-[#1458ff]"
                >
                  <span>{p.a.name} to {p.b.name}</span>
                  <span className="text-[#1458ff]" aria-hidden="true">&rarr;</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default VisaSearch;
