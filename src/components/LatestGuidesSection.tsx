import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Import destination images
const thailandImg = "https://cdn.visas.guide/assets/destinations/thailand.jpg";
const uaeImg = "https://cdn.visas.guide/assets/destinations/uae.jpg";
const japanImg = "https://cdn.visas.guide/assets/destinations/japan.jpg";
const canadaImg = "https://cdn.visas.guide/assets/destinations/canada.jpg";
const franceImg = "https://cdn.visas.guide/assets/destinations/france.jpg";
const singaporeImg = "https://cdn.visas.guide/assets/destinations/singapore.jpg";
const malaysiaImg = "https://cdn.visas.guide/assets/destinations/malaysia.jpg";
const indonesiaImg = "https://cdn.visas.guide/assets/destinations/indonesia.jpg";
const polandImg = "https://cdn.visas.guide/assets/destinations/poland.jpg";
const hungaryImg = "https://cdn.visas.guide/assets/destinations/hungary.jpg";
const slovakiaImg = "https://cdn.visas.guide/assets/destinations/slovakia.jpg";
const sloveniaImg = "https://cdn.visas.guide/assets/destinations/slovenia.jpg";
const icelandImg = "https://cdn.visas.guide/assets/destinations/iceland.jpg";
const lithuaniaImg = "https://cdn.visas.guide/assets/destinations/lithuania.jpg";
const southKoreaImg = "https://cdn.visas.guide/assets/destinations/south-korea.jpg";
const pakistanImg = "https://cdn.visas.guide/assets/destinations/pakistan.jpg";

// Country image mapping
const countryImages: Record<string, string> = {
  'thailand': thailandImg,
  'united-arab-emirates': uaeImg,
  'uae': uaeImg,
  'japan': japanImg,
  'canada': canadaImg,
  'france': franceImg,
  'singapore': singaporeImg,
  'malaysia': malaysiaImg,
  'indonesia': indonesiaImg,
  'poland': polandImg,
  'hungary': hungaryImg,
  'slovakia': slovakiaImg,
  'slovenia': sloveniaImg,
  'iceland': icelandImg,
  'lithuania': lithuaniaImg,
  'south-korea': southKoreaImg,
  'pakistan': pakistanImg,
  'germany': franceImg,
  'italy': franceImg,
  'spain': franceImg,
  'netherlands': franceImg,
  'belgium': franceImg,
  'austria': hungaryImg,
  'switzerland': slovakiaImg,
  'czech-republic': hungaryImg,
  'united-states': canadaImg,
  'usa': canadaImg,
  'united-kingdom': franceImg,
  'uk': franceImg,
  'australia': singaporeImg,
  'new-zealand': singaporeImg,
  'india': pakistanImg,
  'china': japanImg,
  'vietnam': thailandImg,
  'philippines': indonesiaImg,
};

// Extract country slug from title (e.g., "Thailand Visa Requirements" -> "thailand")
const extractCountryFromTitle = (title: string): string | null => {
  // Common patterns: "X Visa Requirements", "X to Y Visa", "How to Get X Visa"
  const patterns = [
    /^([A-Za-z\s-]+?)\s+(?:Visa|Tourist|Travel|Entry)/i,
    /to\s+([A-Za-z\s-]+?)\s+(?:Visa|Tourist|Travel)/i,
  ];
  
  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (match) {
      return match[1].trim().toLowerCase().replace(/\s+/g, '-');
    }
  }
  return null;
};

// Get image for guide based on title
const getGuideImage = (title: string, featuredImageUrl?: string | null): string | null => {
  if (featuredImageUrl) return featuredImageUrl;
  
  const countrySlug = extractCountryFromTitle(title);
  if (countrySlug && countryImages[countrySlug]) {
    return countryImages[countrySlug];
  }
  
  // Try partial matches
  for (const [key, img] of Object.entries(countryImages)) {
    if (title.toLowerCase().includes(key.replace(/-/g, ' '))) {
      return img;
    }
  }
  
  return null;
};

// Get flag emoji from country name
const getCountryFlag = (title: string): string => {
  const flagMap: Record<string, string> = {
    'thailand': '🇹🇭',
    'united arab emirates': '🇦🇪',
    'uae': '🇦🇪',
    'japan': '🇯🇵',
    'canada': '🇨🇦',
    'france': '🇫🇷',
    'germany': '🇩🇪',
    'italy': '🇮🇹',
    'spain': '🇪🇸',
    'singapore': '🇸🇬',
    'malaysia': '🇲🇾',
    'indonesia': '🇮🇩',
    'south korea': '🇰🇷',
    'poland': '🇵🇱',
    'hungary': '🇭🇺',
    'iceland': '🇮🇸',
    'united states': '🇺🇸',
    'usa': '🇺🇸',
    'united kingdom': '🇬🇧',
    'uk': '🇬🇧',
    'australia': '🇦🇺',
    'india': '🇮🇳',
    'china': '🇨🇳',
    'pakistan': '🇵🇰',
  };
  
  const titleLower = title.toLowerCase();
  for (const [country, flag] of Object.entries(flagMap)) {
    if (titleLower.includes(country)) {
      return flag;
    }
  }
  return '🌍';
};

const LatestGuidesSection = () => {
  const { data: guides, isLoading } = useQuery({
    queryKey: ['latest-guides-home'],
    queryFn: async () => {
      // Pinned/featured posts first, then most recently updated
      const { data: featured } = await supabase
        .from('content_pages')
        .select(`
          id, title, slug, excerpt, featured_image_url, updated_at, view_count, is_featured,
          writer:authors(name, slug, avatar_url)
        `)
        .eq('is_published', true)
        .eq('is_featured', true)
        .order('featured_at', { ascending: false })
        .limit(8);

      const featuredIds = (featured || []).map((p: any) => p.id);
      const remaining = 8 - (featured?.length || 0);

      let latest: any[] = [];
      if (remaining > 0) {
        let q = supabase
          .from('content_pages')
          .select(`
            id, title, slug, excerpt, featured_image_url, updated_at, view_count, is_featured,
            writer:authors(name, slug, avatar_url)
          `)
          .eq('is_published', true)
          .order('updated_at', { ascending: false })
          .limit(remaining);
        if (featuredIds.length) q = q.not('id', 'in', `(${featuredIds.join(',')})`);
        const { data } = await q;
        latest = data || [];
      }

      return [...(featured || []), ...latest];
    }
  });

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
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, guides]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' });
  };

  const goToPage = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: pages > 1 ? (i / (pages - 1)) * max : 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <section className="py-10 md:py-12 bg-slate-50" aria-label="Latest guides and updates">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-6">Latest guides and updates</h2>
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-72 shrink-0 rounded-2xl bg-white border animate-pulse">
                <div className="h-40 bg-muted rounded-t-2xl" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded-sm" />
                  <div className="h-3 bg-muted rounded-sm w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!guides?.length) return null;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <section className="py-10 md:py-12 bg-slate-50" aria-label="Latest guides and updates">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Latest guides and updates</h2>
            <p className="text-muted-foreground mt-1">Rule changes and step by step guides.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/guides" className="hidden sm:inline text-primary hover:underline text-sm font-semibold">
              View all
            </Link>
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              aria-label="Previous guides"
              className="h-10 w-10 rounded-full border bg-white hover:bg-muted flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              aria-label="Next guides"
              className="h-10 w-10 rounded-full border bg-white hover:bg-muted flex items-center justify-center transition-colors"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={scroller}
          onScroll={measure}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {guides.map((guide) => {
            const image = getGuideImage(guide.title, guide.featured_image_url);
            const flag = getCountryFlag(guide.title);
            return (
              <Link
                key={guide.id}
                to={`/${guide.slug}`}
                className="group snap-start shrink-0 w-[78%] sm:w-[46%] lg:w-[31%] xl:w-[23.5%] rounded-2xl bg-white border hover:shadow-lg transition-shadow overflow-hidden flex flex-col"
              >
                <div className="h-40 relative overflow-hidden">
                  {image ? (
                    <img
                      src={image}
                      alt={guide.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/30 flex items-center justify-center">
                      <span className="text-5xl font-emoji">{flag}</span>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 text-sm shadow-xs font-emoji">
                    {flag}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-base md:text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {guide.title}
                  </h3>
                  {guide.excerpt && (
                    <p className="text-muted-foreground text-sm line-clamp-2 mt-2">{guide.excerpt}</p>
                  )}
                  <div className="mt-auto pt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Updated {formatDate(guide.updated_at)}</span>
                    <span className="font-semibold text-primary">Read</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {pages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Guide pages">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === page}
                aria-label={`Go to page ${i + 1}`}
                onClick={() => goToPage(i)}
                className={`h-2 rounded-full transition-all ${i === page ? 'w-6 bg-primary' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LatestGuidesSection;
