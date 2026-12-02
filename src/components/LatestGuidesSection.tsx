import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { Link } from "@/lib/router-compat";
import { getCountryHeroImage } from "@/lib/country-hero-images";

const cardPhoto = (url: string) =>
  url.includes("images.unsplash.com") ? url.replace(/w=\d+&h=\d+/, "w=600&h=300").replace(/w=1200(?!&h)/, "w=600") : url;

const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const LatestGuidesSection = () => {
  const { data: countries = [] } = useCountries();
  const { data: guides, isLoading } = useQuery({
    queryKey: ["latest-guides-home"],
    queryFn: async () => {
      // Pinned/featured posts first, then most recently updated
      const { data: featured } = await supabase
        .from("content_pages")
        .select("id, title, slug, excerpt, featured_image_url, updated_at, view_count, is_featured")
        .eq("is_published", true)
        .eq("is_featured", true)
        .order("featured_at", { ascending: false })
        .limit(8);

      const featuredIds = (featured || []).map((p: any) => p.id);
      const remaining = 8 - (featured?.length || 0);

      let latest: any[] = [];
      if (remaining > 0) {
        let q = supabase
          .from("content_pages")
          .select("id, title, slug, excerpt, featured_image_url, updated_at, view_count, is_featured")
          .eq("is_published", true)
          .order("updated_at", { ascending: false })
          .limit(remaining);
        if (featuredIds.length) q = q.not("id", "in", `(${featuredIds.join(",")})`);
        const { data } = await q;
        latest = data || [];
      }

      return [...(featured || []), ...latest];
    },
  });

  // The longest country name found in the title (used for the code chip and the photo).
  const countryFor = (title: string) => {
    const t = title.toLowerCase();
    let best: { code: string; slug: string; len: number } | null = null;
    for (const c of countries) {
      const n = c.name.toLowerCase();
      if (c.code && t.includes(n) && (!best || n.length > best.len)) best = { code: c.code, slug: c.slug, len: n.length };
    }
    return best;
  };
  const codeFor = (title: string): string | null => {
    if (/\b(etias|schengen)\b/.test(title.toLowerCase())) return "EU";
    return countryFor(title)?.code ?? null;
  };
  // Photo: the post's own image if it has a usable one, otherwise the photo of the country in the title.
  const photoFor = (guide: { title: string; featured_image_url?: string | null }): string => {
    const own = guide.featured_image_url;
    if (own && /^(https:\/\/|\/)/.test(own)) return cardPhoto(own);
    const slug = /\b(etias|schengen)\b/i.test(guide.title) ? "france" : countryFor(guide.title)?.slug ?? "";
    return cardPhoto(getCountryHeroImage(slug));
  };

  const scroller = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 4) {
      setPages(1);
      setPage(0);
      return;
    }
    const count = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth));
    setPages(count);
    setPage(Math.min(count - 1, Math.round((el.scrollLeft / max) * (count - 1))));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, guides]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const goToPage = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: pages > 1 ? (i / (pages - 1)) * max : 0, behavior: "smooth" });
  };

  const wrap = "mx-auto w-full max-w-[1200px] px-4 md:px-6";

  if (isLoading) {
    return (
      <section className="bg-[#f4f8ff] pt-11 pb-11 md:pt-14 md:pb-16" aria-label="Latest guides and updates">
        <div className={wrap}>
          <h2 className="m-0 text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-[-0.8px]">
            Latest guides and updates
          </h2>
          <div className="mt-7 flex gap-5 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-[300px] shrink-0 rounded-[20px] bg-white border border-[#e1e8f3] animate-pulse">
                <div className="h-[150px] bg-slate-100 rounded-t-[20px]" />
                <div className="p-5 space-y-2">
                  <div className="h-4 bg-slate-100 rounded-sm" />
                  <div className="h-3 bg-slate-100 rounded-sm w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!guides?.length) return null;

  return (
    <section className="bg-[#f4f8ff] pt-11 pb-11 md:pt-14 md:pb-16" aria-label="Latest guides and updates">
      <div className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-[-0.8px]">
              Latest guides and updates
            </h2>
            <p className="mt-2 mb-0 text-base md:text-[17px] text-[#4a5a75]">
              Rule changes and step by step guides, with official sources.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to="/guides" className="mr-3 text-[15px] font-bold text-[#1458ff] hover:underline">
              View all
            </Link>
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              aria-label="Previous"
              className="hidden md:flex h-11 w-11 rounded-full border border-[#d6deec] bg-white items-center justify-center hover:bg-slate-50"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f1f3d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              aria-label="Next"
              className="hidden md:flex h-11 w-11 rounded-full border border-[#d6deec] bg-white items-center justify-center hover:bg-slate-50"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f1f3d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>

        <div
          ref={scroller}
          onScroll={measure}
          className="mt-7 -mx-1 flex gap-5 overflow-x-auto snap-x snap-mandatory px-1 pt-1 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {guides.map((guide) => {
            const photo = photoFor(guide);
            const isUpdate = /update/i.test(guide.title);
            const code = codeFor(guide.title);
            return (
              <Link
                key={guide.id}
                to={`/${guide.slug}`}
                className="snap-start block flex-[0_0_300px] rounded-[20px] overflow-hidden bg-white border border-[#e1e8f3] shadow-[0_6px_18px_rgba(15,31,61,.06)] hover:shadow-[0_10px_26px_rgba(15,31,61,.12)] transition-shadow"
              >
                <div className="relative h-[150px] bg-[#e1e8f3]">
                  <img
                    src={photo}
                    alt=""
                    width={300}
                    height={150}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                  <span
                    className={`absolute top-3.5 left-3.5 rounded-full px-3 py-1 text-xs font-bold text-[#0b1b2e] ${
                      isUpdate ? "bg-[#fbbf24]" : "bg-white"
                    }`}
                  >
                    {isUpdate ? "UPDATE" : "GUIDE"}
                  </span>
                  {code && (
                    <span className="absolute top-3.5 right-3.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#0f1f3d]">
                      {code}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="m-0 text-[19px] font-bold leading-[1.3] line-clamp-2">{guide.title}</h3>
                  {guide.excerpt && (
                    <p className="mt-2 mb-0 text-sm leading-normal text-[#4a5a75] line-clamp-2">{guide.excerpt}</p>
                  )}
                  <div className="mt-3.5 flex items-center justify-between text-[13px] text-[#6b7b95]">
                    <span>Updated {formatDate(guide.updated_at)}</span>
                    <span className="text-sm font-bold text-[#1458ff]">Read</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {pages > 1 && (
          <div className="mt-2 flex items-center justify-center gap-2" role="tablist" aria-label="Guide pages">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === page}
                aria-label={`Go to page ${i + 1}`}
                onClick={() => goToPage(i)}
                className={`h-2 rounded-full transition-all ${i === page ? "w-[26px] bg-[#1458ff]" : "w-2 bg-[#c5d1e6] hover:bg-[#9fb2cc]"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LatestGuidesSection;
