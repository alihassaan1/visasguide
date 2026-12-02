import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from '@/lib/router-compat';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import SEOHead from '@/components/SEOHead';
import SocialShareButtons from '@/components/SocialShareButtons';
import AuthorBio from '@/components/AuthorBio';
import VisaRoutesInline from '@/components/VisaRoutesInline';
import { AffiliateBannerContainer } from '@/components/AffiliateBannerContainer';
import HomeNewsletter from '@/components/HomeNewsletter';
import { CountryCombobox } from '@/components/CountryCombobox';
import { useCountries } from '@/hooks/useSharedData';
import { getCountryHeroImage } from '@/lib/country-hero-images';
import { stripEmbeddedSchemas } from '@/lib/contentFormatter';
import PassportVisaFree from './PassportVisaFree';
import { useAdminViewCounts } from '@/hooks/useAdminViewCounts';

// Estimate reading time based on content
const estimateReadingTime = (content: string): number => {
  const wordsPerMinute = 200;
  const textContent = content.replace(/<[^>]*>/g, '');
  const wordCount = textContent.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
};

const formatDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

// Adds an id to every h2 and returns the list for the table of contents.
const prepareContent = (html: string) => {
  const toc: { id: string; text: string }[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs: string, inner: string) => {
    const text = inner.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim();
    if (!text) return `<h2${attrs}>${inner}</h2>`;
    const existing = /\sid=["']([^"']+)["']/i.exec(attrs);
    let id = existing ? existing[1] : text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section';
    let n = 2;
    const base = id;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    toc.push({ id, text });
    return existing ? `<h2${attrs}>${inner}</h2>` : `<h2${attrs} id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
};

const articlePhoto = (url: string) =>
  url.includes('images.unsplash.com') ? url.replace(/w=\d+&h=\d+/, 'w=1200&h=600').replace(/w=1200(?!&h)/, 'w=1200') : url;

export default function ContentPage() {
  const { slug } = useParams();
  return slug && /-passport-visa-free-countries$/.test(slug) ? <PassportVisaFree /> : <ArticleContentPage key={slug} />;
}

function ArticleContentPage() {
  const showViewCounts = useAdminViewCounts();
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const prefetched = slug ? (queryClient.getQueryData(['content-page', slug]) as any) : null;
  const [page, setPage] = useState<any>(prefetched ?? null);
  const [loading, setLoading] = useState(!prefetched);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPage = async () => {
      if (!slug) return;

      const cached = queryClient.getQueryData(['content-page', slug]) as any;
      if (cached) {
        setPage(cached);
        setLoading(false);
        void supabase.rpc('increment_content_page_view', { p_slug: cached.slug }).then(({ error }) => {
          if (error) console.error('Page view tracking failed', error);
        });
        return;
      }

      setLoading(true);
      try {
        // Check if user is admin to allow viewing drafts
        const { data: { user } } = await supabase.auth.getUser();
        const { data: userRole } = user ? await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle() : { data: null };
        
        const isAdmin = userRole?.role === 'admin';
        
        // Build query - admins can see all, others only published
        let query = supabase
          .from('content_pages')
          .select('*')
          .eq('slug', slug);
        
        if (!isAdmin) {
          query = query.eq('is_published', true);
        }
        
        const { data, error } = await query.maybeSingle();

        if (error) throw error;

        if (data) {
          setPage(data);
          // Increment view count (RPC — anonymous visitors cannot update the table directly)
          void supabase.rpc('increment_content_page_view', { p_slug: data.slug }).then(({ error }) => {
            if (error) console.error('Page view tracking failed', error);
          });


        } else {
          toast({
            title: "Page not found",
            description: "The requested page could not be found.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('Error fetching page:', error);
        toast({
          title: "Error",
          description: "Failed to load page content.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug, toast, queryClient]);

  const { data: countries = [] } = useCountries();
  const prepared = useMemo(() => prepareContent(stripEmbeddedSchemas(page?.content || '')), [page?.content]);

  // The country named in the title (longest match), used for the photo, the route checker and related links.
  const titleCountry = useMemo(() => {
    const t = (page?.title || '').toLowerCase();
    let best: any = null;
    for (const c of countries) {
      const n = c.name.toLowerCase();
      if (t.includes(n) && (!best || n.length > best.name.length)) best = c;
    }
    return best;
  }, [page?.title, countries]);

  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  useEffect(() => { if (titleCountry) setToId((v) => v || titleCountry.id); }, [titleCountry]);
  const fromC = countries.find((c) => c.id === fromId);
  const toC = countries.find((c) => c.id === toId);
  const checkHref = fromC && toC && fromC.id !== toC.id ? `/visa-requirements/${fromC.slug}-to-${toC.slug}` : '/countries';

  const { data: related = [] } = useQuery({
    queryKey: ['guide-related', page?.slug, titleCountry?.name ?? ''],
    enabled: !!page?.slug,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      let q = supabase
        .from('content_pages')
        .select('title, slug')
        .eq('is_published', true)
        .neq('slug', page.slug)
        .not('slug', 'like', 'visa-requirements/%')
        .order('updated_at', { ascending: false })
        .limit(4);
      if (titleCountry) q = q.ilike('title', `%${titleCountry.name}%`);
      const { data } = await q;
      return data || [];
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-[400px] w-full rounded-xl" />
              <Skeleton className="h-96 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
            <p className="text-muted-foreground">The page you're looking for doesn't exist.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const readingTime = estimateReadingTime(page.content || '');
  const isUpdate = /update/i.test(page.title);
  const own = page.featured_image_url;
  const photo: string | null =
    own && /^(https:\/\/|\/)/.test(own) ? articlePhoto(own) : titleCountry ? articlePhoto(getCountryHeroImage(titleCountry.slug)) : null;
  const shortTitle = page.title.length > 48 ? `${page.title.slice(0, 45)}...` : page.title;

  return (
    <div className="min-h-screen bg-white text-[#0f1f3d]">
      <SEOHead
        title={page.meta_title || `${page.title} | Visas.Guide`}
        description={page.meta_description || page.excerpt || `Learn about ${page.title} on Visas.Guide`}
        canonical={`https://visas.guide/${page.slug}`}
        keywords={page.keywords || []}
        ogImage={page.featured_image_url}
        seoIndex={page.seo_index !== false}
      />

      <section className="bg-[#0b1b2e] bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        {!page.is_published && (
          <div className="bg-[#fbbf24] py-2 text-center text-sm font-semibold text-[#0b1b2e]">
            Preview mode: this page is not published yet
          </div>
        )}
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 pb-10 pt-8 md:gap-[18px] md:px-6 md:pb-14 md:pt-11">
          <nav aria-label="Breadcrumb" className="text-sm text-[#9fb2cc]">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-1.5">/</span>
            <Link to="/guides" className="hover:text-white">Guides</Link>
            <span className="mx-1.5">/</span>
            <span className="text-[#c3d0e4]">{titleCountry?.name ?? shortTitle}</span>
          </nav>
          <div className="text-sm font-bold uppercase tracking-[2px] text-[#5eead4]">{isUpdate ? 'Latest updates' : 'Guide'}</div>
          <h1 className="m-0 max-w-[900px] text-[32px] font-extrabold leading-[1.1] tracking-[-1px] sm:text-[40px] lg:text-5xl lg:tracking-[-1.4px]">
            {page.title}
          </h1>
          {page.excerpt && (
            <p className="m-0 max-w-[720px] text-[17px] leading-[1.55] text-[#c3d0e4] md:text-[19px]">{page.excerpt}</p>
          )}
        </div>
      </section>

      <div className="bg-white py-8 md:py-11">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-start gap-[34px] px-4 md:px-6">
          <article className="min-w-0 flex-[2_1_600px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#4a5a75]">
              <span className={`inline-block rounded-full px-2.5 py-[3px] text-xs font-bold ${isUpdate ? 'bg-[#fde9b8] text-[#7a4b00]' : 'bg-[#dce8fb] text-[#1c3f78]'}`}>
                {isUpdate ? 'UPDATE' : 'GUIDE'}
              </span>
              <span>Updated <time dateTime={page.updated_at}>{formatDate(page.updated_at)}</time></span>
              <span>{readingTime} min read</span>
              {showViewCounts && <span>{(page.view_count || 0).toLocaleString()} views</span>}
            </div>

            {photo && (
              <div className="mt-[18px] aspect-[16/8] overflow-hidden rounded-[18px] bg-[#e1e8f3]">
                <img
                  src={photo}
                  alt={page.title}
                  width={1200}
                  height={600}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                  onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }}
                />
              </div>
            )}

            <div
              className="prose max-w-none mt-7 text-[17px]
                prose-headings:scroll-mt-6 prose-headings:font-extrabold prose-headings:text-[#0f1f3d] prose-headings:tracking-tight
                prose-h2:mt-10 prose-h2:mb-3 prose-h2:text-[26px] prose-h2:leading-tight
                prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-xl
                prose-p:text-[#2c3c58] prose-p:leading-[1.7] prose-p:mb-4
                prose-a:text-[#1458ff] prose-a:font-semibold prose-a:no-underline hover:prose-a:underline
                prose-strong:text-[#0f1f3d] prose-strong:font-bold
                prose-ul:text-[#2c3c58] prose-ol:text-[#2c3c58] prose-li:leading-relaxed
                prose-blockquote:not-italic prose-blockquote:border-l-[#1458ff] prose-blockquote:bg-[#f4f8ff] prose-blockquote:rounded-r-xl prose-blockquote:px-5 prose-blockquote:py-2
                prose-img:rounded-2xl prose-hr:border-[#e1e8f3]"
              dangerouslySetInnerHTML={{ __html: prepared.html }}
            />

            <div id="check-your-route" className="my-8 scroll-mt-6 rounded-2xl border border-[#dce8fb] bg-[#f4f8ff] p-5 md:p-[22px]">
              <div className="text-[13px] font-bold uppercase tracking-[1.5px] text-[#1458ff]">Check your own route</div>
              <div className="mt-3 flex flex-wrap items-end gap-2.5">
                <div className="min-w-0 flex-[1_1_170px]">
                  <CountryCombobox countries={countries} value={fromId} onValueChange={setFromId} label="From" placeholder="My passport" />
                </div>
                <div className="min-w-0 flex-[1_1_170px]">
                  <CountryCombobox countries={countries} value={toId} onValueChange={setToId} label="To" placeholder="Destination" />
                </div>
                <Link
                  to={checkHref}
                  className="inline-flex h-[52px] w-full items-center justify-center rounded-xl bg-[#1458ff] px-6 font-bold text-white transition-colors hover:bg-[#0f47d1] sm:w-auto"
                >
                  Check visa
                </Link>
              </div>
            </div>

            <VisaRoutesInline slug={page.slug} />

            <div className="mt-10 border-t border-[#e1e8f3] pt-6">
              <h3 className="mb-3 text-sm font-bold text-[#4a5a75]">Share this guide</h3>
              <SocialShareButtons
                url={`https://visas.guide/${page.slug}`}
                title={page.title}
                description={page.excerpt || page.meta_description}
              />
            </div>

            <div className="mt-8">
              <AuthorBio writerId={page.writer_id} />
            </div>
          </article>

          <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-[18px]">
            {prepared.toc.length > 1 && (
              <nav aria-label="In this guide" className="rounded-2xl border border-[#e1e8f3] bg-white p-[22px] lg:sticky lg:top-5">
                <div className="mb-1.5 text-[13px] font-bold uppercase tracking-[1.5px] text-[#1458ff]">In this guide</div>
                {prepared.toc.slice(0, 10).map((h) => (
                  <a key={h.id} href={`#${h.id}`} className="block border-t border-[#e9eef6] py-2.5 text-[15px] font-semibold hover:text-[#1458ff]">
                    {h.text}
                  </a>
                ))}
                <a href="#check-your-route" className="block border-t border-[#e9eef6] py-2.5 text-[15px] font-semibold hover:text-[#1458ff]">
                  Check your route
                </a>
              </nav>
            )}

            {(related.length > 0 || titleCountry) && (
              <div className="rounded-2xl border border-[#e1e8f3] bg-white p-[22px]">
                <div className="mb-1.5 text-[13px] font-bold uppercase tracking-[1.5px] text-[#1458ff]">Related</div>
                {titleCountry && (
                  <Link to={`/countries/${titleCountry.slug}`} className="block border-t border-[#e9eef6] py-3 text-[15px] font-semibold hover:text-[#1458ff]">
                    {titleCountry.name} entry guide
                  </Link>
                )}
                {related.map((r: any) => (
                  <Link key={r.slug} to={`/${r.slug}`} className="block border-t border-[#e9eef6] py-3 text-[15px] font-semibold hover:text-[#1458ff]">
                    {r.title}
                  </Link>
                ))}
              </div>
            )}

            <div className="empty:hidden">
              <AffiliateBannerContainer position="sidebar-right" showLabel />
            </div>
          </aside>
        </div>
      </div>

      <HomeNewsletter />
      <Footer />
    </div>
  );
}
