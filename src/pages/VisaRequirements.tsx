import { visaPairMeta } from "@/lib/public-seo";
import { useCountries } from "@/hooks/useSharedData";
import { useParams, Link } from "@/lib/router-compat";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Loader2 } from "lucide-react";
import { stripEmbeddedSchemas } from "@/lib/contentFormatter";
import { fetchMoreRoutes } from "@/lib/route-more";
import FAQSchema from "@/components/FAQSchema";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import AuthorBio from "@/components/AuthorBio";
import ArticleSchema from "@/components/ArticleSchema";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import SocialShareButtons from "@/components/SocialShareButtons";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";

const WRAP = "mx-auto w-full max-w-[1200px] px-4 md:px-6";
const H2 = "m-0 text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-[-0.8px]";

const formatDate = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const entryLabel = (type?: string | null) =>
  ({ visa_free: "Visa free", visa_on_arrival: "Visa on arrival", e_visa: "e-Visa", visa_required: "Visa required" } as Record<string, string>)[type || ""] || null;

const applicationLabel = (type?: string | null) =>
  ({ visa_free: "None needed", visa_on_arrival: "On arrival", e_visa: "Online, before travel", visa_required: "Before travel" } as Record<string, string>)[type || ""] || null;

const RouteLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="flex justify-between gap-2.5 rounded-[14px] border border-[#e1e8f3] bg-white px-[18px] py-[15px] text-[15px] font-semibold hover:border-[#1458ff] transition-colors"
  >
    <span>{label}</span>
    <span className="text-[#1458ff]">&rarr;</span>
  </Link>
);

const VisaRequirements = () => {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);

  // Normalize: strip the redundant trailing "-visa-requirements" so the canonical URL
  // is always /visa-requirements/{from}-to-{to}. Redirect duplicates to consolidate SEO.
  const normalizedSlug = slug?.replace(/-visa-requirements$/, '') || '';

  useEffect(() => {
    if (slug && slug !== normalizedSlug) {
      window.history.replaceState(null, '', `/visa-requirements/${normalizedSlug}`);
    }
  }, [slug, normalizedSlug]);

  // Parse normalized slug to get from and to country slugs
  const slugParts = normalizedSlug.split("-to-");
  const fromSlug = slugParts[0];
  const toSlug = slugParts[1];


  // Fetch countries
  const { data: countries = [] } = useCountries();

  const fromCountry = countries.find(c => c.slug === fromSlug);
  const toCountry = countries.find(c => c.slug === toSlug);

  // Fetch visa requirement
  const { data: visaRequirement, isLoading } = useQuery({
    queryKey: ['visa-requirement', fromCountry?.id, toCountry?.id],
    queryFn: async () => {
      if (!fromCountry || !toCountry) return null;

      const { data, error } = await supabase
        .from('visa_requirements')
        .select('*')
        .eq('from_country_id', fromCountry.id)
        .eq('to_country_id', toCountry.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!fromCountry && !!toCountry
  });

  // Related routes (seeded by the route loader; falls back to a browser query)
  const { data: more } = useQuery({
    queryKey: ['route-more', fromCountry?.id, toCountry?.id],
    queryFn: () => fetchMoreRoutes(supabase, countries, fromCountry!.id, toCountry!.id),
    enabled: !!fromCountry && !!toCountry,
    staleTime: 60 * 60 * 1000,
  });

  // Fetch AI-generated content page
  const { data: contentPage, isLoading: contentLoading } = useQuery({
    queryKey: ['visa-content-page', fromSlug, toSlug],
    queryFn: async () => {
      const slugFormats = [
        `${fromSlug}-to-${toSlug}-visa-requirements`,
        `visa-requirements/${fromSlug}-to-${toSlug}`,
        `${fromSlug}-to-${toSlug}`,
      ];
      
      for (const slugFormat of slugFormats) {
        const { data, error } = await supabase
          .from('content_pages')
          .select('*')
          .eq('slug', slugFormat)
          .eq('is_published', true)
          .maybeSingle();
        
        if (data && !error) return data;
      }
      
      const { data: iLikeData, error: iLikeError } = await supabase
        .from('content_pages')
        .select('*')
        .ilike('slug', `%${fromSlug}%${toSlug}%visa%`)
        .eq('is_published', true)
        .limit(1)
        .maybeSingle();
      
      if (iLikeData && !iLikeError) return iLikeData;
      
      return null;
    },
    enabled: !!fromSlug && !!toSlug && !visaRequirement
  });

  // Auto-generate content when no data exists
  useEffect(() => {
    const generateContent = async () => {
      if (visaRequirement || contentPage || isGenerating || generatedContent) return;
      if (isLoading || contentLoading) return;
      if (!fromCountry || !toCountry) return;

      setIsGenerating(true);
      
      try {
        const { data, error } = await supabase.functions.invoke('generate-visa-content', {
          body: { fromSlug, toSlug }
        });

        if (error) throw error;

        if (data?.success && data?.content) {
          setGeneratedContent(data.content);
          queryClient.invalidateQueries({ queryKey: ['visa-content-page', fromSlug, toSlug] });
          
          if (!data.cached) {
            toast({
              title: "Content Generated",
              description: "Visa information has been generated for this route."
            });
          }
        }
      } catch (error: any) {
        console.error('Error generating visa content:', error);
      } finally {
        setIsGenerating(false);
      }
    };

    generateContent();
  }, [visaRequirement, contentPage, isLoading, contentLoading, fromCountry, toCountry, fromSlug, toSlug, isGenerating, generatedContent, queryClient, toast]);

  if (isLoading || contentLoading || !fromCountry || !toCountry) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className={`${WRAP} py-8`}>
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-56 w-full rounded-xl mb-6" />
          <Skeleton className="h-96 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  const { title: pageTitle, description: metaDescription } = visaPairMeta(fromCountry.name, toCountry.name, visaRequirement);
  const displayContent = generatedContent || contentPage?.content;

  const F = fromCountry.name;
  const T = toCountry.name;
  const type = visaRequirement?.requirement_type as string | undefined;
  const days = visaRequirement?.max_stay_days as number | null | undefined;
  const label = entryLabel(type);
  const updated = formatDate(visaRequirement?.last_updated);
  const url = `https://visas.guide/visa-requirements/${normalizedSlug}`;
  const stayText = days ? ` for up to ${days} days` : "";

  const headline =
    type === "visa_free" ? `Visa free${stayText}`
    : type === "visa_on_arrival" ? `Visa on arrival${stayText}`
    : type === "e_visa" ? "e-Visa required"
    : type === "visa_required" ? "Visa required"
    : null;

  const answer =
    type === "visa_free" ? `${F} citizens do not need a visa to enter ${T} for a short stay${days ? `, up to ${days} days` : ""}.`
    : type === "visa_on_arrival" ? `${F} citizens can get a visa on arrival in ${T}${days ? ` and stay up to ${days} days` : ""}.`
    : type === "e_visa" ? `${F} citizens need an e-visa to enter ${T}. You apply online before you travel.`
    : type === "visa_required" ? `${F} citizens need a visa to enter ${T}. Apply before you travel, and check the ${T} embassy or official government site for how.`
    : null;

  // Fee and processing time only make sense for entry types that involve an application.
  const showApplicationFacts = type === "e_visa" || type === "visa_required" || type === "visa_on_arrival";
  const fee = showApplicationFacts && visaRequirement?.fee_usd && Number(visaRequirement.fee_usd) > 0 ? Number(visaRequirement.fee_usd) : null;
  const processing = (type === "e_visa" || type === "visa_required") && visaRequirement?.processing_time_days ? visaRequirement.processing_time_days : null;

  const tiles: { k: string; v: string }[] = [];
  if (label) tiles.push({ k: "Entry type", v: label });
  if (days) tiles.push({ k: "Stay allowed", v: `${days} days` });
  const app = applicationLabel(type);
  if (app) tiles.push({ k: "Application", v: app });
  if (processing) tiles.push({ k: "Processing time", v: `${processing} days` });
  if (fee) tiles.push({ k: "Fee", v: `${fee} USD` });
  if (updated) tiles.push({ k: "Last updated", v: updated });

  const faqs: { question: string; answer: string }[] = [];
  if (answer) {
    faqs.push({ question: `Do ${F} citizens need a visa for ${T}?`, answer });
    if (days && (type === "visa_free" || type === "visa_on_arrival")) {
      faqs.push({ question: type === "visa_on_arrival" ? `How long can a ${F} citizen stay in ${T} with a visa on arrival?` : `How long can a ${F} citizen stay in ${T} without a visa?`, answer: `Up to ${days} days, according to the rule we have stored for this route.` });
    }
  }
  faqs.push({ question: "How often is this page updated?", answer: updated ? `This route was last updated on ${updated}. Rules change often, so confirm with the official source before you travel.` : "Rules change often, so confirm with the official source before you travel." });

  const byId = (id: string) => countries.find((c) => c.id === id);
  const otherRoutes = (more?.others || []).map(byId).filter(Boolean) as typeof countries;
  const placeRoutes = (more?.places || []).map(byId).filter(Boolean) as typeof countries;

  const prose = "prose prose-slate max-w-[780px] text-[17px] leading-[1.7] text-[#2c3c58]";

  return (
    <div className="min-h-screen bg-white text-[#0f1f3d]">
      <SEOHead
        title={pageTitle}
        description={metaDescription}
        canonical={url}
        keywords={[
          `${T} visa`,
          `${T} visa for ${F}`,
          `${F} to ${T} visa`,
          `${T} visa requirements`,
          `do ${F} citizens need a visa for ${T}`,
          `${T} visa requirements for ${F} citizens`,
          `${T} entry requirements`,
        ]}
        seoIndex={contentPage?.seo_index !== false}
      />

      {/* Hero */}
      <section className="bg-[#0b1b2e] bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className={`${WRAP} flex flex-col items-start gap-[18px] pt-8 pb-10 md:pt-11 md:pb-14`}>
          <nav aria-label="Breadcrumb" className="text-sm text-[#9fb2cc]">
            <Link to="/" className="hover:text-white">Home</Link>
            {" / "}
            <Link to="/visa-search" className="hover:text-white">Visa Checker</Link>
            {" / "}
            <Link to={`/countries/${fromCountry.slug}`} className="hover:text-white">{F}</Link>
            {" / "}
            <Link to={`/countries/${toCountry.slug}`} className="hover:text-white">{T}</Link>
          </nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">VISA REQUIREMENTS</div>
          <h1 className="m-0 max-w-[900px] text-[34px] sm:text-[40px] md:text-[48px] leading-[1.1] font-extrabold tracking-[-1px] md:tracking-[-1.4px]">
            {T} visa requirements for {F} citizens
          </h1>
          {(headline || updated) && (
            <p className="m-0 max-w-[720px] text-[17px] md:text-[19px] leading-[1.55] text-[#c3d0e4]">
              {headline ? `${headline}.` : ""}
              {updated ? ` Last updated ${updated}.` : ""}
            </p>
          )}
        </div>
      </section>

      {/* The answer */}
      <section className="bg-[#f4f8ff] py-10 md:py-12">
        <div className={`${WRAP} flex flex-wrap items-start gap-7`}>
          <div className="flex-[2_1_560px] min-w-0 rounded-2xl border border-[#e1e8f3] bg-white p-[22px] shadow-[0_12px_30px_rgba(15,31,61,.08)]">
            <div className="text-xs font-bold tracking-[1.5px] text-[#5b6b85]">THE ANSWER</div>
            {headline && answer ? (
              <>
                <h2 className="mt-2.5 mb-0 text-[28px] md:text-[34px] font-extrabold tracking-[-0.8px] leading-tight">{headline}</h2>
                <p className="mt-3 mb-0 text-[17px] leading-[1.65] text-[#2c3c58]">{answer}</p>
                {tiles.length > 0 && (
                  <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5">
                    {tiles.map((t) => (
                      <div key={t.k} className="rounded-[14px] bg-[#f4f8ff] p-[18px]">
                        <div className="text-[13px] font-semibold text-[#5b6b85]">{t.k}</div>
                        <div className="mt-1 text-[22px] md:text-[26px] font-extrabold leading-tight">{t.v}</div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-4 mb-0 text-sm text-[#4a5a75]">
                  Fee and processing time are shown only where they apply to this type of entry. Confirm with the
                  official {T} source before you travel.
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-2.5 mb-0 text-[28px] md:text-[34px] font-extrabold tracking-[-0.8px] leading-tight">
                  We do not have a stored rule for this route yet
                </h2>
                <p className="mt-3 mb-0 text-[17px] leading-[1.65] text-[#2c3c58]">
                  Check the {T} embassy or official government site for entry rules for {F} citizens, and make sure your
                  passport is valid for the whole stay.
                </p>
              </>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/visa-search" className="inline-block rounded-xl bg-[#1458ff] hover:bg-[#0f47d1] transition-colors px-[22px] py-3.5 text-base font-bold text-white">
                Check another route
              </Link>
              <Link to={`/countries/${toCountry.slug}`} className="inline-block rounded-xl border border-[#d6deec] bg-white hover:bg-slate-50 px-[22px] py-3.5 text-base font-bold">
                {T} entry guide
              </Link>
            </div>
          </div>

          <aside className="flex-[1_1_280px] min-w-0 rounded-2xl border border-[#e1e8f3] bg-white p-[22px]">
            <div className="mb-1.5 text-[13px] font-bold tracking-[1.5px] text-[#1458ff]">KEEP READING</div>
            {[
              { to: `/countries/${toCountry.slug}`, label: `${T} visa requirements for every passport` },
              { to: `/countries/${fromCountry.slug}`, label: `Where can a ${F} passport go?` },
              { to: "/passport-index", label: "Passport rankings" },
              { to: "/policy-updates", label: "Latest rule changes" },
              { to: "/guides", label: "All visa guides" },
            ].map((l) => (
              <Link key={l.to + l.label} to={l.to} className="block border-t border-[#e9eef6] py-3 text-[15px] font-semibold hover:text-[#1458ff]">
                {l.label}
              </Link>
            ))}
          </aside>
        </div>
      </section>

      {/* Documents and notes */}
      {visaRequirement && ((visaRequirement.requirements && visaRequirement.requirements.length > 0) || visaRequirement.notes) && (
        <section className="bg-white py-10 md:py-14">
          <div className={WRAP}>
            <div className="grid gap-5 md:grid-cols-2">
              {visaRequirement.requirements && visaRequirement.requirements.length > 0 && (
                <div className="rounded-[18px] bg-[#f4f8ff] p-7">
                  <h2 className="m-0 text-2xl font-extrabold tracking-[-0.4px]">Required documents</h2>
                  <ul className="mt-4 mb-0 space-y-3 p-0 list-none">
                    {visaRequirement.requirements.map((req: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-[16px] leading-normal text-[#2c3c58]">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#22c3a0] text-[12px] font-bold text-white" aria-hidden="true">&#10003;</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {visaRequirement.notes && (
                <div className="rounded-[18px] bg-[#f4f8ff] p-7">
                  <h2 className="m-0 text-2xl font-extrabold tracking-[-0.4px]">Important notes</h2>
                  <p className="mt-4 mb-0 text-[16px] leading-[1.65] text-[#2c3c58]">{visaRequirement.notes}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Long-form guide */}
      <section className="bg-white py-10 md:py-14">
        <div className={WRAP}>
          {displayContent ? (
            <>
              <h2 className={H2}>What {F} citizens need for {T}</h2>
              <p className="mt-2 mb-0 text-[17px] text-[#4a5a75]">Read this before you book.</p>
              <div className="mt-6">
                <div className={prose} dangerouslySetInnerHTML={{ __html: stripEmbeddedSchemas(displayContent) }} />
              </div>
            </>
          ) : isGenerating ? (
            <div className="flex flex-col items-center py-10 text-center">
              <Loader2 className="mb-4 h-10 w-10 animate-spin text-[#1458ff]" />
              <h2 className="m-0 text-xl font-bold">Generating visa information</h2>
              <p className="mt-2 max-w-md text-[#4a5a75]">
                We are gathering detailed information for {F} citizens travelling to {T}.
              </p>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <span className="text-sm text-[#4a5a75]">Share this guide:</span>
            <SocialShareButtons url={url} title={pageTitle} />
          </div>
          <div className="mt-6"><AuthorBio /></div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#f4f8ff] py-10 md:py-14">
        <div className={WRAP}>
          <h2 className={H2}>Frequently asked questions</h2>
          <div className="mt-6 max-w-[860px] border-b border-[#e1e8f3]">
            {faqs.map((f) => (
              <div key={f.question} className="border-t border-[#e1e8f3] py-[18px]">
                <h3 className="m-0 text-lg font-bold">{f.question}</h3>
                <p className="mt-2 mb-0 text-base leading-[1.65] text-[#4a5a75]">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-white py-8 empty:hidden">
        <AffiliateBannerContainer position="in-content" showLabel className={WRAP} />
      </div>

      {/* More routes */}
      {(otherRoutes.length > 0 || placeRoutes.length > 0) && (
        <section className="bg-white pb-12 pt-4 md:pb-16">
          <div className={WRAP}>
            <h2 className={H2}>More routes</h2>
            {otherRoutes.length > 0 && (
              <>
                <div className="mb-3 mt-6 text-sm font-bold tracking-[1.5px] text-[#1458ff]">
                  TO {T.toUpperCase()} FROM OTHER PASSPORTS
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
                  {otherRoutes.map((c) => (
                    <RouteLink key={c.id} to={`/visa-requirements/${c.slug}-to-${toCountry.slug}`} label={`${c.name} to ${T}`} />
                  ))}
                </div>
              </>
            )}
            {placeRoutes.length > 0 && (
              <>
                <div className="mb-3 mt-7 text-sm font-bold tracking-[1.5px] text-[#1458ff]">
                  FROM {F.toUpperCase()} TO OTHER PLACES
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
                  {placeRoutes.map((c) => (
                    <RouteLink key={c.id} to={`/visa-requirements/${fromCountry.slug}-to-${c.slug}`} label={`${F} to ${c.name}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      <FAQSchema faqs={faqs} pageUrl={url} visible />
      <ArticleSchema
        title={pageTitle}
        description={metaDescription}
        url={url}
        keywords={[`${T} visa`, `${F} to ${T}`, "visa requirements"]}
      />
      <BreadcrumbSchema
        items={[
          { name: "Visa Requirements", url: "/visa-search" },
          { name: F, url: `/countries/${fromSlug}` },
          { name: `${F} to ${T}`, url: `/visa-requirements/${normalizedSlug}` },
        ]}
        showVisual={false}
      />

      <Footer />
    </div>
  );
};

export default VisaRequirements;
