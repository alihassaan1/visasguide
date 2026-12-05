import { useCountries } from "@/hooks/useSharedData";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Globe, Shield, ChevronLeft, ChevronRight, TrendingUp, MapPin, Plane, Award, Info } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import FAQSchema from "@/components/FAQSchema";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";

const CURRENT_YEAR = new Date().getFullYear();

const PassportRankings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedContinent, setSelectedContinent] = useState<string>("all");
  const itemsPerPage = 50;

  const { data: sharedCountries, isLoading } = useCountries();
  const allCountries = useMemo(
    () => (sharedCountries || []).filter((c) => c.passport_rank != null).sort((a, b) => (a.passport_rank as number) - (b.passport_rank as number)),
    [sharedCountries]
  );

  const continents = useMemo(() => {
    if (!allCountries) return [];
    const unique = [...new Set(allCountries.map(c => c.continent).filter(Boolean))];
    return unique.sort();
  }, [allCountries]);

  const filteredCountries = useMemo(() => {
    if (!allCountries) return [];
    let filtered = allCountries;

    if (searchTerm) {
      filtered = filtered.filter(country =>
        country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        country.code.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedContinent !== "all") {
      filtered = filtered.filter(country => country.continent === selectedContinent);
    }

    return filtered;
  }, [allCountries, searchTerm, selectedContinent]);

  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
  const paginatedCountries = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredCountries.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCountries, currentPage, itemsPerPage]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleContinentChange = (continent: string) => {
    setSelectedContinent(continent);
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getRankBadge = (rank: number) => {
    if (rank <= 3) return 'bg-yellow-500 text-white';
    if (rank <= 10) return 'bg-emerald-500 text-white';
    if (rank <= 25) return 'bg-blue-500 text-white';
    if (rank <= 50) return 'bg-indigo-500 text-white';
    return 'bg-muted text-muted-foreground';
  };

  const getOrdinalSuffix = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const topCountries = allCountries?.slice(0, 5) || [];
  const totalCountriesCount = allCountries?.length || 0;
  const avgScore = allCountries ? Math.round(allCountries.reduce((sum, c) => sum + (c.passport_score || 0), 0) / allCountries.length) : 0;
  const maxScore = allCountries ? Math.max(...allCountries.map(c => c.passport_score || 0)) : 0;

  return (
    <div className="min-h-screen bg-white">
      <BreadcrumbSchema items={[
        { name: "Passport Index", url: "/passport-index" },
      ]} />
      <SEOHead
        title={`Passport Index ${CURRENT_YEAR} – World Passport Rankings & Visa-Free Score | Visas.Guide`}
        description={`Passport Index ${CURRENT_YEAR}: Compare ${totalCountriesCount} passports ranked by visa-free score & travel freedom. See which passport is the strongest, visa-free countries list, and global mobility rankings. Updated ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}.`}
        canonical="https://visas.guide/passport-index"
        keywords={[
          'passport index', 'passport ranking', 'passport rankings', 'world passport rankings',
          'passport strength', 'passport power ranking', `passport index ${CURRENT_YEAR}`,
          `passport rankings ${CURRENT_YEAR}`, 'strongest passports', 'most powerful passport',
          'visa free countries', 'passport score', 'global mobility',
          'travel freedom index', 'best passports', 'passport comparison',
          'visa free access', 'visa on arrival', 'eVisa countries',
          'henley passport index', 'visa free countries for passport',
          'passport power rankings', 'destination significance score',
          'global visa wait times', 'passport power ranking'
        ]}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Dataset",
            "name": `Passport Index Rankings ${CURRENT_YEAR}`,
            "description": `Comprehensive passport ranking system evaluating ${totalCountriesCount} countries based on visa-free access, visa on arrival, eVisas, and global mobility. Updated ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}.`,
            "url": "https://visas.guide/passport-index",
            "keywords": "passport rankings, passport index, visa free countries, passport power, global mobility",
            "creator": { "@type": "Organization", "name": "Visas.Guide", "url": "https://visas.guide" },
            "license": "https://visas.guide/terms-of-service",
            "temporalCoverage": String(CURRENT_YEAR),
            "spatialCoverage": { "@type": "Place", "name": "Worldwide" }
          })
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": `What is the most powerful passport in ${CURRENT_YEAR}?`,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": topCountries.length > 0
                    ? `The ${topCountries[0].name} passport is ranked #1 in ${CURRENT_YEAR} with a score of ${topCountries[0].passport_score}, offering visa-free or visa-on-arrival access to the most destinations worldwide.`
                    : `Check our latest rankings for the most up-to-date passport power data.`
                }
              },
              {
                "@type": "Question",
                "name": "How is passport strength measured?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Passport strength is measured by counting the number of destinations a passport holder can access without a prior visa, including visa-free entry, visa on arrival (VOA), electronic travel authorization (eTA), and eVisa destinations."
                }
              },
              {
                "@type": "Question",
                "name": "What is the difference between visa-free and visa on arrival?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Visa-free means you can enter a country without any visa. Visa on arrival (VOA) means you receive your visa at the port of entry. Both allow travel without advance visa application, but VOA may involve fees and paperwork at arrival."
                }
              }
            ]
          })
        }}
      />

      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb"><Link to="/" className="hover:text-white">Home</Link> / <span className="text-white">Passport Rankings</span></nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">PASSPORT RANKING</div>
          <h1 className="m-0 text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">World passport ranking {CURRENT_YEAR}</h1>
          <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">See where your passport ranks, how many destinations it reaches, and where it needs a visa.</p>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <div className="rounded-2xl border border-[#e1e8f3] bg-white p-5 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4a5a75]" />
                <input
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Find your passport"
                  className="h-12 w-full rounded-xl border border-[#d6deec] bg-white pl-10 pr-3 text-[15px] outline-none focus:border-[#1458ff]"
                />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["all", ...continents].map((c) => (
                <button
                  key={c as string}
                  type="button"
                  onClick={() => handleContinentChange(c as string)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${selectedContinent === c ? "bg-[#1458ff] text-white" : "bg-[#eef3fc] text-[#0f1f3d]"}`}
                >
                  {c === "all" ? "All" : (c as string)}
                </button>
              ))}
            </div>

            <div className="mt-5">
              <div className="grid grid-cols-[56px_1fr_auto] gap-3 px-3 pb-2 text-xs font-bold tracking-[1px] text-[#4a5a75]">
                <span>RANK</span><span>PASSPORT</span><span className="text-right">VISA-FREE DESTINATIONS</span>
              </div>
              {isLoading ? (
                <p className="py-10 text-center text-[#4a5a75]">Loading passport rankings...</p>
              ) : paginatedCountries.length === 0 ? (
                <p className="py-10 text-center text-[#4a5a75]">No passports match your search.</p>
              ) : (
                paginatedCountries.map((country) => (
                  <Link
                    key={country.id}
                    to={`/countries/${country.slug}`}
                    className="grid grid-cols-[56px_1fr_auto] items-center gap-3 border-t border-[#e9eef6] px-3 py-3 text-[15px] hover:bg-[#f4f8ff]"
                  >
                    <b className="text-[#1458ff]">#{country.passport_rank}</b>
                    <span className="truncate font-semibold">{country.flag_emoji || ""} {country.name}</span>
                    <span className="text-right text-[#4a5a75]"><b className="text-[#0f1f3d]">{country.visa_free_destinations || 0}</b> visa free</span>
                  </Link>
                ))
              )}
            </div>

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between gap-3">
                <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="rounded-xl border border-[#d6deec] px-4 py-2.5 text-sm font-bold disabled:opacity-40">Previous</button>
                <span className="text-sm text-[#4a5a75]">Page {currentPage} of {totalPages} · {filteredCountries.length} passports</span>
                <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="rounded-xl border border-[#d6deec] px-4 py-2.5 text-sm font-bold disabled:opacity-40">Next</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px] md:text-[34px]">Insights</h2>
          <p className="mt-2 text-[17px] text-[#4a5a75]">Short facts, each taken from the data behind the table.</p>
          <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
            {topCountries[0] && (
              <div className="rounded-2xl border border-[#e1e8f3] bg-[#f4f8ff] p-[22px]">
                <div className="text-[44px] font-extrabold">#{topCountries[0].passport_rank}</div>
                <div className="text-[15px] text-[#4a5a75]">{topCountries[0].name} holds the top rank in our data.</div>
              </div>
            )}
            <div className="rounded-2xl border border-[#e1e8f3] bg-[#f4f8ff] p-[22px]">
              <div className="text-[44px] font-extrabold">{maxScore}</div>
              <div className="text-[15px] text-[#4a5a75]">highest passport score in our data (destinations accessible).</div>
            </div>
            <div className="rounded-2xl border border-[#e1e8f3] bg-[#f4f8ff] p-[22px]">
              <div className="text-[44px] font-extrabold">{totalCountriesCount}</div>
              <div className="text-[15px] text-[#4a5a75]">passports ranked, each linking to its own country page.</div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white pb-10">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <div className="mb-1.5 text-right text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</div>
          <AffiliateBannerContainer position="in-content" />
        </div>
      </section>

      <section className="bg-[#f4f8ff] py-14">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px] md:text-[34px]">About the ranking</h2>
          <div className="mt-6 max-w-[860px] border-b border-[#e1e8f3]">
            {[
              { q: "How is passport strength measured?", a: "By counting the destinations a passport holder can reach without applying for a visa in advance, including visa-free entry, visa on arrival, eTA and eVisa." },
              { q: "What is the difference between visa-free and visa on arrival?", a: "Visa-free means you enter with your passport alone. Visa on arrival means you receive the visa at the border, which may involve a form and a fee. Neither needs an embassy visit." },
              { q: "What is an eTA?", a: "An electronic entry permission linked to your passport, applied for online before you board. It is not a visa." },
              { q: "Can the ranking change?", a: "Yes. It changes when countries sign visa agreements, launch e-Visa programs or add restrictions. Each country page shows its own data." },
            ].map((f) => (
              <div key={f.q} className="border-t border-[#e1e8f3] py-[18px]">
                <h3 className="m-0 text-lg font-bold">{f.q}</h3>
                <p className="m-0 mt-2 text-base leading-[1.65] text-[#4a5a75]">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PassportRankings;
