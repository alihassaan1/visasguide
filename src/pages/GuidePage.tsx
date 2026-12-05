import { useParams, Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import SocialShareButtons from "@/components/SocialShareButtons";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatArticleContent } from "@/lib/contentFormatter";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import NewsletterSignup from "@/components/NewsletterSignup";
import { useCountries } from "@/hooks/useSharedData";
import { guidePhoto } from "@/lib/guide-photo";

const GuidePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: countries = [] } = useCountries();

  const { data: guide, isLoading, error } = useQuery({
    queryKey: ['guide', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const { data: relatedGuides } = useQuery({
    queryKey: ['related-guides', guide?.guide_type],
    queryFn: async () => {
      const { data } = await supabase
        .from('guides')
        .select('id, title, slug, guide_type, difficulty, read_time_minutes, country_id, featured_image_url')
        .neq('slug', slug)
        .limit(3);
      return data || [];
    },
    enabled: !!guide,
  });

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'hard': return 'bg-red-500/10 text-red-600 border-red-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <Skeleton className="h-96 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !guide) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Guide Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The guide you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link to="/guides">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Guides
            </Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const pageUrl = `https://visas.guide/guides/${slug}`;
  const diffClass: Record<string, string> = {
    easy: "bg-[#d9f7ee] text-[#0b6b52]",
    medium: "bg-[#fdf1cf] text-[#7a5200]",
    hard: "bg-[#fde2e2] text-[#8f2323]",
  };
  const heroPhoto = guidePhoto(guide, countries, 1200, 600);
  const chip = "rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-bold";

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={guide.seo_title || guide.title}
        description={guide.seo_description || guide.excerpt || `Complete guide to ${guide.title}`}
        canonical={pageUrl}
        ogType="article"
      />

      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/guides" className="hover:text-white">Guides</Link> / <span className="text-white">{guide.title}</span>
          </nav>
          <div className="text-sm font-bold uppercase tracking-[2px] text-[#5eead4]">{(guide.guide_type || "guide").replace(/[-_]/g, " ")}</div>
          <h1 className="m-0 max-w-[900px] text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">{guide.title}</h1>
          {guide.excerpt && <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">{guide.excerpt}</p>}
          <div className="flex flex-wrap gap-2.5">
            {guide.difficulty && <span className={`rounded-full px-3 py-1.5 text-[13px] font-bold capitalize ${diffClass[guide.difficulty.toLowerCase()] || "bg-white/15"}`}>{guide.difficulty}</span>}
            {guide.read_time_minutes && <span className={chip}>{guide.read_time_minutes} min read</span>}
            {guide.published_at && <span className={chip}>{formatDate(guide.published_at)}</span>}
          </div>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-8 px-5 md:px-6">
          <article className="min-w-0 flex-[2_1_600px] space-y-6">
            {heroPhoto && (
              <img
                src={heroPhoto}
                alt={guide.title}
                className="aspect-[2/1] w-full rounded-2xl object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            )}
            <div className="rounded-2xl border border-[#e1e8f3] bg-white p-6 md:p-8">
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: formatArticleContent(guide.content) }} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e1e8f3] bg-white p-[22px]">
              <div className="text-[19px] font-extrabold">Check your own route</div>
              <Link to="/visa-search" className="rounded-xl bg-[#1458ff] px-[22px] py-3.5 font-bold text-white">Open the Visa Checker</Link>
            </div>

            <AffiliateBannerContainer position="in-content" />

            <div>
              <p className="mb-3 text-sm text-[#4a5a75]">Share this guide:</p>
              <SocialShareButtons url={pageUrl} title={guide.title} description={guide.excerpt || ''} />
            </div>
          </article>

          <aside className="min-w-0 flex-[1_1_300px] space-y-5 lg:max-w-[340px] lg:sticky lg:top-6 lg:self-start">
            <div>
              <span className="mb-1 block text-center text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</span>
              <AffiliateBannerContainer position="sidebar-right" />
            </div>
            <NewsletterSignup variant="sidebar" />
          </aside>
        </div>
      </section>

      {relatedGuides && relatedGuides.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-[1200px] px-5 md:px-6">
            <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px] md:text-[32px]">More guides</h2>
            <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5">
              {relatedGuides.map((r) => (
                <Link key={r.id} to={`/guides/${r.slug}`} className="block overflow-hidden rounded-2xl border border-[#e1e8f3] bg-white">
                  {guidePhoto(r, countries, 600, 300) ? (
                    <img src={guidePhoto(r, countries, 600, 300) as string} alt={r.title} loading="lazy" className="h-[140px] w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }} />
                  ) : (
                    <div className="h-[140px] w-full bg-[#dfe8f6]" />
                  )}
                  <div className="px-4 py-3.5">
                    <div className="line-clamp-2 font-bold">{r.title}</div>
                    {r.read_time_minutes && <div className="mt-1 text-sm text-[#4a5a75]">{r.read_time_minutes} min read</div>}
                  </div>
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

export default GuidePage;
