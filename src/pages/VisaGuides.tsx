import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { guidePhoto } from "@/lib/guide-photo";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";

const GUIDES_PER_PAGE = 9;

const CATEGORY_LABEL: Record<string, string> = {
  application: "Application",
  requirements: "Requirements",
  tips: "Tips and advice",
  comparison: "Comparison",
};

const DIFFICULTY_CLASS: Record<string, string> = {
  easy: "bg-[#d9f7ee] text-[#0b6b52]",
  medium: "bg-[#fdf1cf] text-[#7a5200]",
  hard: "bg-[#fde2e2] text-[#8f2323]",
};

const labelFor = (type: string | null) =>
  CATEGORY_LABEL[type || ""] || (type ? type.replace(/[_-]/g, " ") : "Guide");

const formatDate = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const VisaGuides = () => {
  const { data: countries = [] } = useCountries();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: guides, isLoading } = useQuery({
    queryKey: ["visa-guides"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guides")
        .select("*")
        .not("published_at", "is", null)
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const categories = useMemo(() => {
    const types = new Set((guides || []).map((g) => g.guide_type).filter(Boolean) as string[]);
    return ["All", ...Array.from(types)];
  }, [guides]);

  const filtered = useMemo(() => {
    let result = guides || [];
    if (activeCategory !== "All") result = result.filter((g) => g.guide_type === activeCategory);
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.excerpt?.toLowerCase().includes(q) ||
          g.guide_type?.toLowerCase().includes(q),
      );
    }
    // Featured guides first, then newest.
    return [...result].sort((a, b) => Number(!!b.is_featured) - Number(!!a.is_featured));
  }, [guides, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / GUIDES_PER_PAGE));
  const pageItems = filtered.slice((currentPage - 1) * GUIDES_PER_PAGE, currentPage * GUIDES_PER_PAGE);

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
      active ? "bg-[#0f1f3d] text-white" : "bg-[#eef3fc] text-[#0f1f3d] hover:bg-[#dce8fb]"
    }`;

  return (
    <div className="min-h-screen bg-white text-[#0f1f3d]">
      <SEOHead
        title="Visa Application Guides & Travel Documentation Tips 2026 | Visas.Guide"
        description="Step-by-step visa application guides for popular destinations. Expert tips on Schengen, US ESTA, UK visitor visas, and more. Avoid common mistakes and get approved."
        canonical="https://visas.guide/guides"
        keywords={["visa application guide", "how to apply for visa", "schengen visa guide", "ESTA application", "UK visa tips", "visa documentation", "travel visa help"]}
      />

      <section className="bg-[#0b1b2e] bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 pb-10 pt-8 md:gap-[18px] md:px-6 md:pb-14 md:pt-11">
          <nav aria-label="Breadcrumb" className="text-sm text-[#9fb2cc]">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="text-[#c3d0e4]">Guides</span>
          </nav>
          <div className="text-sm font-bold uppercase tracking-[2px] text-[#5eead4]">Guides</div>
          <h1 className="m-0 max-w-[900px] text-[32px] font-extrabold leading-[1.1] tracking-[-1px] sm:text-[40px] lg:text-5xl lg:tracking-[-1.4px]">
            Visa guides and travel information
          </h1>
          <p className="m-0 max-w-[720px] text-[17px] leading-[1.55] text-[#c3d0e4] md:text-[19px]">
            Step by step guides for visa applications, documents and entry rules, with the date each one was published.
          </p>
        </div>
      </section>

      <section className="bg-[#f4f8ff] py-8 md:py-12">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-start gap-7 px-4 md:px-6">
          <div className="min-w-0 flex-[2_1_600px]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-0 flex-[1_1_240px]">
                <label htmlFor="guide-search" className="sr-only">Search guides</label>
                <input
                  id="guide-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="Search guides"
                  className="h-12 w-full rounded-xl border border-[#d6deec] bg-white px-4 text-base text-[#0f1f3d] outline-none placeholder:text-[#7a8aa5] focus:border-[#1458ff]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={chip(activeCategory === c)}
                    onClick={() => { setActiveCategory(c); setCurrentPage(1); }}
                  >
                    {c === "All" ? "All guides" : labelFor(c)}
                  </button>
                ))}
              </div>
            </div>

            {!isLoading && (
              <p className="mb-0 mt-5 text-sm text-[#4a5a75]">
                {filtered.length} guide{filtered.length !== 1 ? "s" : ""}
                {searchQuery ? ` for "${searchQuery}"` : ""}
              </p>
            )}

            {isLoading ? (
              <div className="mt-6 grid gap-5 sm:grid-cols-2" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-[330px] animate-pulse rounded-[20px] bg-white" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-[#e1e8f3] bg-white p-8 text-center">
                <h2 className="m-0 text-2xl font-extrabold">No guides found</h2>
                <p className="mt-2 text-[#4a5a75]">
                  {searchQuery ? `No results for "${searchQuery}". Try a different search.` : "Check back soon for new guides."}
                </p>
                {searchQuery && (
                  <button type="button" className="mt-2 font-bold text-[#1458ff]" onClick={() => setSearchQuery("")}>
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {pageItems.map((guide) => {
                  const photo = guidePhoto(guide, countries);
                  const diff = guide.difficulty?.toLowerCase() || "";
                  return (
                    <Link
                      key={guide.id}
                      to={`/guides/${guide.slug}`}
                      className="block overflow-hidden rounded-[20px] border border-[#e1e8f3] bg-white shadow-[0_6px_18px_rgba(15,31,61,.06)] transition-shadow hover:shadow-[0_10px_26px_rgba(15,31,61,.12)]"
                    >
                      <div className="relative h-[170px] bg-[#e1e8f3]">
                        {photo && (
                          <img
                            src={photo}
                            alt=""
                            width={600}
                            height={300}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                          />
                        )}
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0b1b2e]">
                          {guide.is_featured ? "FEATURED" : labelFor(guide.guide_type).toUpperCase()}
                        </span>
                        {diff && DIFFICULTY_CLASS[diff] && (
                          <span className={`absolute right-3.5 top-3.5 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${DIFFICULTY_CLASS[diff]}`}>
                            {guide.difficulty}
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <h2 className="m-0 line-clamp-2 text-[19px] font-bold leading-[1.3]">{guide.title}</h2>
                        {guide.excerpt && (
                          <p className="mb-0 mt-2 line-clamp-2 text-sm leading-normal text-[#4a5a75]">{guide.excerpt}</p>
                        )}
                        <div className="mt-3.5 flex items-center justify-between text-[13px] text-[#6b7b95]">
                          <span>
                            {formatDate(guide.published_at)}
                            {guide.read_time_minutes ? ` · ${guide.read_time_minutes} min read` : ""}
                          </span>
                          <span className="text-sm font-bold text-[#1458ff]">Read</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button type="button" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} className={`${chip(false)} disabled:opacity-40`}>
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" onClick={() => setCurrentPage(n)} className={chip(currentPage === n)} aria-current={currentPage === n ? "page" : undefined}>
                    {n}
                  </button>
                ))}
                <button type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)} className={`${chip(false)} disabled:opacity-40`}>
                  Next
                </button>
              </div>
            )}
          </div>

          <aside className="min-w-0 flex-[1_1_300px] lg:max-w-[340px]">
            <div className="flex flex-col gap-[18px] lg:sticky lg:top-5">
              <div className="rounded-2xl border border-[#e1e8f3] bg-white p-[22px]">
                <div className="mb-1.5 text-[13px] font-bold uppercase tracking-[1.5px] text-[#1458ff]">Keep exploring</div>
                {[
                  { to: "/visa-search", label: "Visa checker" },
                  { to: "/schengen-visa-guide", label: "Schengen visa guide" },
                  { to: "/passport-index", label: "Passport rankings" },
                  { to: "/policy-updates", label: "Latest rule changes" },
                  { to: "/blog", label: "Travel blog" },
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

      <Footer />
    </div>
  );
};

export default VisaGuides;
