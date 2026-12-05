import { useCountries } from "@/hooks/useSharedData";
import { useParams, Link, useNavigate } from "@/lib/router-compat";
import { stripEmbeddedSchemas } from "@/lib/contentFormatter";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { countryCodeToFlagEmoji } from "@/lib/utils";
import { useEffect, useState } from "react";
import SEOHead from "@/components/SEOHead";
import NewsletterSignup from "@/components/NewsletterSignup";
import AuthorBio from "@/components/AuthorBio";
import RelatedContent from "@/components/RelatedContent";
import ArticleSchema from "@/components/ArticleSchema";
import SocialShareButtons from "@/components/SocialShareButtons";
import { CountryCombobox } from "@/components/CountryCombobox";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import VisaAlertTicker from "@/components/VisaAlertTicker";
import CityCards from "@/components/CityCards";
import GetYourGuideWidget from "@/components/GetYourGuideWidget";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import FAQSchema from "@/components/FAQSchema";
import CountryPolicyTimeline from "@/components/CountryPolicyTimeline";
import StickyVisaCheckBar from "@/components/StickyVisaCheckBar";
import RelatedSearches from "@/components/RelatedSearches";
import { useDetectedCountry } from "@/hooks/useDetectedCountry";

const CountryGuide = () => {
  const { countrySlug } = useParams<{ countrySlug: string }>();
  const navigate = useNavigate();
  const [selectedPassportCountry, setSelectedPassportCountry] = useState<string>("");
  const [showAllVisitors, setShowAllVisitors] = useState(false);
  const [visitorSearch, setVisitorSearch] = useState("");
  
  
  const { data: allCountries, isLoading: countryLoading } = useCountries();
  const country = countrySlug ? (allCountries || []).find((c) => c.slug === countrySlug) ?? null : null;

  const { data: guideContent } = useQuery({
    queryKey: ['country-guide-content', countrySlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('content_pages')
        .select('*')
        .eq('slug', `countries/${countrySlug}`)
        .eq('is_published', true)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!countrySlug
  });

  useEffect(() => {
    if (country?.id) {
      void supabase.rpc('increment_page_view_count', { p_country_id: country.id }).then(({ error }) => {
        if (error) console.error('View count tracking failed', error);
      });

    }
  }, [country?.id]);

  // Passport selector uses the same shared countries list (allCountries above)


  // Auto-detect user's passport country via IP geolocation
  const detectedCode = useDetectedCountry();
  useEffect(() => {
    if (selectedPassportCountry || !detectedCode || !allCountries?.length) return;
    const match = allCountries.find(c => c.code?.toUpperCase() === detectedCode);
    if (match && match.slug !== countrySlug) {
      setSelectedPassportCountry(match.id);
    }
  }, [detectedCode, allCountries, selectedPassportCountry, countrySlug]);

  const { data: visaRequirements } = useQuery({
    queryKey: ['visa-requirements', country?.id],
    queryFn: async () => {
      if (!country?.id) return [];
      const { data, error } = await supabase
        .from('visa_requirements')
        .select(`
          *,
          from_country:countries!visa_requirements_from_country_id_fkey(name, code, flag_emoji, slug),
          to_country:countries!visa_requirements_to_country_id_fkey(name, code, flag_emoji)
        `)
        .eq('to_country_id', country.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!country?.id
  });

  const { data: computedVisaFreeCount } = useQuery({
    queryKey: ['visa-free-count', country?.id],
    queryFn: async () => {
      if (!country?.id) return 0;
      const { count, error } = await supabase
        .from('visa_requirements')
        .select('id', { count: 'exact', head: true })
        .eq('from_country_id', country.id)
        .in('requirement_type', ['visa_free', 'visa_on_arrival', 'eTA_required', 'evisa_required']);
      if (error) throw error;
      return count || 0;
    },
    enabled: !!country?.id && (country?.visa_free_destinations == null || country?.visa_free_destinations === 0)
  });

  const { data: processingTimes } = useQuery({
    queryKey: ['processing-times', country?.id],
    queryFn: async () => {
      if (!country?.id) return [];
      const { data, error } = await supabase
        .from('processing_times')
        .select('*')
        .eq('country_id', country.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!country?.id
  });

  const getRequirementColor = (type: string) => {
    switch (type) {
      case 'visa_free': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'visa_on_arrival': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'eTA_required': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'visa_required': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const formatRequirementType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  if (countryLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded-sm w-1/3"></div>
            <div className="h-48 bg-muted rounded-sm"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-32 bg-muted rounded-sm"></div>
                <div className="h-64 bg-muted rounded-sm"></div>
              </div>
              <div className="h-96 bg-muted rounded-sm"></div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!country) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <h1 className="text-2xl font-bold mb-4">Country Not Found</h1>
            <p className="text-muted-foreground">The country you're looking for doesn't exist in our database.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const countryAbbreviations: Record<string, string> = {
    'saint-kitts-and-nevis': 'St Kitts',
    'united-states': 'USA',
    'united-kingdom': 'UK',
    'united-arab-emirates': 'UAE',
    'czech-republic': 'Czechia',
    'south-korea': 'South Korea',
    'new-zealand': 'New Zealand',
    'hong-kong': 'Hong Kong',
    'saudi-arabia': 'Saudi Arabia',
  };
  
  const ctrName = countryAbbreviations[country.slug] || country.name;
  
  const metaTitle = guideContent?.meta_title || 
    (country.slug === 'jordan' 
      ? `Jordan & Petra Visa Requirements 2026 | Entry Guide & Requirements`
      : `${ctrName} Visa Requirements 2026 | ${country.name !== ctrName ? country.name + ' ' : ''}Entry Guide & Requirements`);
  
  const metaDescription = guideContent?.meta_description || 
    (country.slug === 'jordan'
      ? `Do you need a visa to visit Petra & Jordan? ✓ Jordan visa requirements ✓ Petra entry info ✓ Visa-free countries ✓ Application process. Updated 2026 guide.`
      : `Do you need a visa for ${ctrName}? ✓ Complete ${country.name} visa requirements ✓ Visa-free countries ✓ Application process ✓ Processing times. Updated 2026 guide.`);

  const visaFreeCount = country.visa_free_destinations || computedVisaFreeCount || 0;


  const cardCls = "box-border rounded-2xl border border-[#e1e8f3] bg-white p-[22px]";
  const eyebrowCls = "text-[13px] font-bold tracking-[1.5px] text-[#1458ff]";
  const reqs = visaRequirements || [];
  const countOf = (...types: string[]) => reqs.filter((r) => types.includes(r.requirement_type)).length;
  const typeRows = [
    { label: "Visa free", count: countOf("visa_free"), color: "#12b886" },
    { label: "Visa on arrival", count: countOf("visa_on_arrival"), color: "#4dabf7" },
    { label: "e-Visa / eTA", count: countOf("evisa_required", "eTA_required"), color: "#845ef7" },
    { label: "Visa required", count: countOf("visa_required"), color: "#f08c00" },
  ];
  const totalRoutes = reqs.length;
  const facts = [
    { label: "Capital", value: country.capital },
    { label: "Currency", value: country.currency },
    { label: "Language", value: country.language },
    { label: "Region", value: country.region },
    { label: "Population", value: country.population ? formatNumber(country.population) : null },
    { label: "Annual visitors", value: country.annual_tourists ? formatNumber(country.annual_tourists) : null },
    { label: "Peak season", value: country.peak_travel_months },
  ].filter((f) => f.value) as { label: string; value: string }[];
  const routeList = showAllVisitors ? reqs : reqs.slice(0, 12);
  const faqItems = [
    { q: `Who needs a visa for ${country.name}?`, a: totalRoutes ? `It depends on your passport. ${typeRows[3].count} of the ${totalRoutes} passports in our data need a visa before travel, and the rest are visa free, on arrival or e-Visa.` : `It depends on your passport. Pick yours above to see the answer for ${country.name}.` },
    ...(totalRoutes ? [{ q: `Which passports are visa free for ${country.name}?`, a: `${typeRows[0].count} passports in our data. Use the route links above for the exact stay length for your own.` }] : []),
    { q: `What documents do I need to travel to ${country.name}?`, a: "Generally a valid passport (with at least 6 months validity), proof of return travel, proof of accommodation and enough funds. Some passports also need a visa or eVisa." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={metaTitle}
        description={metaDescription}
        canonical={`https://visas.guide/countries/${country.slug}`}
        keywords={[
          `${country.name} visa`, `${country.name} visa requirements`, `do I need a visa for ${country.name}`, 
          `is ${country.name} visa free`, `${country.name} visa-free countries`, `${country.name} passport`, 
          `${country.name} evisa`, `travel to ${country.name}`, `${country.name} entry requirements`, 
          `${country.name} visa ${new Date().getFullYear()}`,
          ...(country.slug === 'jordan' ? ['petra visa', 'visa for petra jordan', 'do you need a visa to visit petra', 'jordan petra entry requirements'] : []),
          ...(country.slug === 'united-kingdom' ? ['do uk citizens need a visa for usa', 'uk visa requirements', 'uk passport visa free'] : []),
          ...(country.slug === 'united-states' ? ['do uk citizens need a visa for usa', 'do us citizens need a visa for uk', 'us visa requirements'] : []),
        ]}
      />
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": `${country.name} Visa Requirements & Travel Guide`,
            "description": `Complete visa requirements, passport information, and travel guide for ${country.name}.`,
            "url": `https://visas.guide/countries/${country.slug}`,
            "mainEntity": {
              "@type": "Country",
              "name": country.name,
              "identifier": country.code
            }
          })
        }}
      />

      <FAQSchema
        faqs={[
          { question: `Do I need a visa for ${country.name}?`, answer: `Visa requirements for ${country.name} depend on your nationality. Many countries enjoy visa-free or visa-on-arrival access. Check our detailed ${country.name} visa requirements guide for your specific passport.` },
          { question: `How long can I stay in ${country.name} without a visa?`, answer: `The duration of visa-free stays in ${country.name} varies by nationality, typically ranging from 30 to 90 days. Some nationalities require a visa for any length of stay.` },
          { question: `What documents do I need to travel to ${country.name}?`, answer: `Generally you need a valid passport (with at least 6 months validity), proof of return travel, proof of accommodation, and sufficient funds. Some nationalities also need a visa or eVisa.` },
          { question: `Is there an eVisa available for ${country.name}?`, answer: `${country.name} may offer eVisa options for certain nationalities. An eVisa allows you to apply online before travel, avoiding embassy visits. Check the specific requirements for your passport.` },
          ...(country.slug === 'jordan' ? [
            { question: 'Do you need a visa to visit Petra?', answer: 'Petra is located in Jordan, so you need a valid Jordanian visa to visit. Many nationalities can get a visa on arrival at Queen Alia International Airport or land borders. The Jordan Pass (starting from 70 JOD) includes your visa fee and Petra entrance, making it the best option for tourists. Citizens of some Arab countries can enter visa-free.' },
          ] : []),
          ...(country.slug === 'united-kingdom' ? [
            { question: 'Do UK citizens need a visa for USA?', answer: 'No, UK citizens do not need a traditional visa for short tourist or business visits to the USA. British passport holders can travel to the US under the Visa Waiver Program (VWP) by obtaining an ESTA (Electronic System for Travel Authorization) online before departure. The ESTA is valid for 2 years and allows stays of up to 90 days.' },
          ] : []),
          ...(country.slug === 'united-states' ? [
            { question: 'Do UK citizens need a visa for USA?', answer: 'No, UK citizens can visit the USA without a visa under the Visa Waiver Program. They need to apply for an ESTA online before travel, which costs $21 and is valid for 2 years, allowing stays of up to 90 days per visit.' },
            { question: 'Do US citizens need a visa for UK?', answer: 'No, US citizens do not need a visa to visit the United Kingdom for tourism or business stays of up to 6 months. You simply need a valid US passport. For longer stays, work, or study, you will need to apply for the appropriate UK visa.' },
          ] : []),
        ]}
        pageUrl={`https://visas.guide/countries/${country.slug}`}
      />


      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/countries" className="hover:text-white">Destinations</Link> / <span className="text-white">{country.name}</span>
          </nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">COUNTRY GUIDE</div>
          <h1 className="m-0 max-w-[900px] text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">{ctrName} visa requirements</h1>
          <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">
            See who can enter {country.name} visa free, who needs a visa, and what changed in {new Date().getFullYear()}.
          </p>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-5">
            <div className={cardCls}>
              <div className={eyebrowCls}>WHO CAN ENTER {country.name.toUpperCase()}</div>
              {totalRoutes > 0 ? (
                <>
                  <p className="mb-3 mt-2 text-[15px] text-[#4a5a75]">Entry type for {totalRoutes} passports travelling to {country.name}.</p>
                  {typeRows.map((r) => (
                    <div key={r.label} className="my-2 flex items-center gap-3">
                      <div className="w-[120px] shrink-0 text-[15px] font-semibold sm:w-[150px]">{r.label}</div>
                      <div className="h-4 flex-1 rounded-full bg-[#eef3fb]">
                        <div className="h-4 rounded-full" style={{ width: `${(r.count / totalRoutes) * 100}%`, background: r.color }} />
                      </div>
                      <div className="w-[46px] text-right font-extrabold">{r.count}</div>
                    </div>
                  ))}
                </>
              ) : (
                <p className="mt-2 text-[15px] text-[#4a5a75]">Visa requirement data for this destination is coming soon.</p>
              )}
            </div>

            <div className={cardCls}>
              <div className={`${eyebrowCls} mb-2.5`}>{country.name.toUpperCase()} AT A GLANCE</div>
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-4 border-t border-[#e9eef6] py-2.5 text-[15px]">
                  <span className="text-[#4a5a75]">{f.label}</span>
                  <b className="text-right">{f.value}</b>
                </div>
              ))}
            </div>

            <div className={cardCls}>
              <VisaAlertTicker countryId={country.id} countryName={country.name} />
              <CountryPolicyTimeline countryId={country.id} countrySlug={country.slug} countryName={country.name} />
            </div>

            {country.passport_rank != null && (
              <div className={cardCls}>
                <div className={eyebrowCls}>THE {country.name.toUpperCase()} PASSPORT</div>
                <div className="mt-1.5 text-[44px] font-extrabold">#{country.passport_rank}</div>
                <p className="mb-3 text-[15px] text-[#4a5a75]">in the visas.guide passport ranking</p>
                {visaFreeCount > 0 && <div className="mb-4 text-[15px] leading-[1.9]">{visaFreeCount} visa-free or easy-entry destinations</div>}
                <Link to="/passport-index" className="inline-block rounded-xl border border-[#d6deec] bg-white px-[22px] py-3.5 text-base font-bold">See the full ranking</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="check-visa" className="scroll-mt-24 bg-white py-14">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <h2 className="m-0 text-[28px] font-extrabold leading-[1.15] tracking-[-0.8px] md:text-[34px]">Check {country.name} from your passport</h2>
          <p className="mt-2 text-[17px] text-[#4a5a75]">Pick any passport to see the answer on its own page.</p>
          <div className="mt-6 flex max-w-[760px] flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <CountryCombobox countries={allCountries || []} value={selectedPassportCountry} onValueChange={setSelectedPassportCountry} placeholder="Your passport country..." />
            </div>
            <button
              type="button"
              disabled={!selectedPassportCountry}
              onClick={() => {
                const from = (allCountries || []).find((c) => c.id === selectedPassportCountry);
                if (from) navigate(`/visa-requirements/${from.slug}-to-${country.slug}-visa-requirements`);
              }}
              className="shrink-0 rounded-xl bg-[#1458ff] px-[22px] py-3.5 text-base font-bold text-white disabled:opacity-50"
            >
              Check requirements
            </button>
          </div>

          {routeList.length > 0 && (
            <>
              <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3">
                {routeList.map((req) => (
                  <Link
                    key={req.id}
                    to={`/visa-requirements/${req.from_country?.slug}-to-${country.slug}-visa-requirements`}
                    className="flex items-center justify-between gap-2.5 rounded-[14px] border border-[#e1e8f3] bg-white px-[18px] py-[15px] text-[15px] font-semibold hover:border-[#1458ff]"
                  >
                    <span className="truncate">{req.from_country?.flag_emoji || countryCodeToFlagEmoji(req.from_country?.code) || "🏳️"} {req.from_country?.name} to {country.name}</span>
                    <span className="text-[#1458ff]">→</span>
                  </Link>
                ))}
              </div>
              {visaRequirements && visaRequirements.length > 12 && (
                <button type="button" onClick={() => setShowAllVisitors(!showAllVisitors)} className="mt-4 text-[15px] font-bold text-[#1458ff]">
                  {showAllVisitors ? "Show fewer passports" : `Show all ${visaRequirements.length} passports`}
                </button>
              )}
            </>
          )}
        </div>
      </section>

      <section className="bg-[#f4f8ff] py-14">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-8 px-5 md:px-6">
          <div className="min-w-0 flex-[2_1_600px] space-y-8">
            <div>
              <h2 className="m-0 text-[28px] font-extrabold leading-[1.15] tracking-[-0.8px] md:text-[34px]">{country.name} entry guide</h2>
              <p className="mt-2 text-[17px] text-[#4a5a75]">What to know before you go.</p>
            </div>

            {guideContent && (
              <div className="rounded-2xl border border-[#e1e8f3] bg-white p-6">
                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: stripEmbeddedSchemas(guideContent.content) }} />
              </div>
            )}

            <CityCards countryId={country.id} countrySlug={country.slug} countryName={country.name} />

            {processingTimes && processingTimes.length > 0 && (
              <div className={cardCls}>
                <div className={`${eyebrowCls} mb-2`}>PROCESSING TIMES</div>
                {processingTimes.slice(0, 5).map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-4 border-t border-[#e9eef6] py-2.5 text-[15px]">
                    <span><b>{t.visa_type}</b>{t.embassy_location ? <span className="text-[#4a5a75]"> · {t.embassy_location}</span> : null}</span>
                    <span className="font-bold">{t.processing_time_days} days</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className={cardCls}>
                <div className={`${eyebrowCls} mb-2`}>ESSENTIAL DOCUMENTS</div>
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-[15px] text-[#2c3c58]">
                  <li>Valid passport (6+ months validity)</li>
                  <li>Visa or eVisa, if required</li>
                  <li>Return or onward ticket</li>
                </ul>
              </div>
              <div className={cardCls}>
                <div className={`${eyebrowCls} mb-2`}>MAY BE REQUIRED</div>
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-[15px] text-[#2c3c58]">
                  <li>Proof of accommodation</li>
                  <li>Proof of sufficient funds</li>
                  <li>Travel insurance</li>
                </ul>
              </div>
            </div>

            <GetYourGuideWidget countryId={country.id} numberOfItems={4} />
            <SocialShareButtons url={`https://visas.guide/countries/${country.slug}`} title={`${country.name} Visa Guide`} description={`Complete visa requirements and travel guide for ${country.name}`} />
            <AuthorBio writerId={guideContent?.writer_id ?? undefined} />
          </div>

          <aside className="min-w-0 flex-[1_1_300px] space-y-5 lg:max-w-[340px] lg:self-start lg:sticky lg:top-6">
            <div>
              <span className="mb-1 block text-center text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</span>
              <AffiliateBannerContainer position="sidebar-right" />
            </div>
            <NewsletterSignup variant="sidebar" />
            <RelatedContent currentSlug={country.slug} contentType="country" country={country.slug} />
            <RelatedSearches countryId={country.id} countrySlug={country.slug} countryName={country.name} />
          </aside>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <h2 className="m-0 text-[28px] font-extrabold leading-[1.15] tracking-[-0.8px] md:text-[34px]">Frequently asked questions</h2>
          <div className="mt-6 max-w-[860px] border-b border-[#e1e8f3]">
            {faqItems.map((f) => (
              <div key={f.q} className="border-t border-[#e1e8f3] py-[18px]">
                <h3 className="m-0 text-lg font-bold">{f.q}</h3>
                <p className="m-0 mt-2 text-base leading-[1.65] text-[#4a5a75]">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ArticleSchema
        title={`${country.name} Visa Guide`}
        description={`Complete visa requirements and travel guide for ${country.name}. Entry requirements, visa types, and travel tips.`}
        url={`https://visas.guide/countries/${country.slug}`}
        keywords={[`${country.name} visa`, `${country.name} travel guide`, "visa requirements", country.continent || ""].filter(Boolean)}
      />

      <StickyVisaCheckBar
        countries={allCountries || []}
        destinationName={ctrName}
        destinationSlug={country.slug}
        selectedPassport={selectedPassportCountry}
        onSelectPassport={setSelectedPassportCountry}
      />

      <Footer />
    </div>
  );
};

export default CountryGuide;
