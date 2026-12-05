import { useParams, Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import NewsletterSignup from "@/components/NewsletterSignup";
import { formatArticleContent } from "@/lib/contentFormatter";
import { getBlogFallbackImage, isBrokenImageUrl } from "@/lib/blogImageMap";
import AuthorBio from "@/components/AuthorBio";
import ArticleSchema from "@/components/ArticleSchema";
import RelatedContent from "@/components/RelatedContent";
import SocialShareButtons from "@/components/SocialShareButtons";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";

const NewsArticle = () => {
  const { slug } = useParams<{ slug: string }>();
  
  // First try news_articles table
  const { data: newsArticle, isLoading: newsLoading } = useQuery({
    queryKey: ['news-article', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('news_articles')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!slug
  });

  // If not found in news_articles, try content_pages (for blog posts)
  const { data: contentPage, isLoading: contentLoading } = useQuery({
    queryKey: ['content-page-blog', slug],
    queryFn: async () => {
      // Try exact slug match first
      let { data, error } = await supabase
        .from('content_pages')
        .select(`
          *,
          writer:authors(name, slug, avatar_url, bio)
        `)
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      
      if (!data) {
        // Try with blog/ prefix
        const result = await supabase
          .from('content_pages')
          .select(`
            *,
            writer:authors(name, slug, avatar_url, bio)
          `)
          .eq('slug', `blog/${slug}`)
          .eq('is_published', true)
          .maybeSingle();
        
        data = result.data;
        error = result.error;
      }
      
      if (error) throw error;
      return data;
    },
    enabled: !!slug && !newsArticle && !newsLoading
  });

  // Combine article from either source
  const article = newsArticle || contentPage;
  const isLoading = newsLoading || (contentLoading && !newsArticle);
  const isFromContentPages = !newsArticle && !!contentPage;

  const { data: relatedArticles } = useQuery({
    queryKey: ['related-articles', newsArticle?.categories],
    queryFn: async () => {
      if (!newsArticle?.categories || newsArticle.categories.length === 0) return [];
      
      const { data, error } = await supabase
        .from('news_articles')
        .select('*')
        .neq('id', newsArticle.id)
        .overlaps('categories', newsArticle.categories)
        .not('published_at', 'is', null)
        .order('published_at', { ascending: false })
        .limit(3);
      
      if (error) throw error;
      return data;
    },
    enabled: !!newsArticle
  });

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article?.title,
          text: isFromContentPages ? article?.excerpt : (article as any)?.excerpt,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded-sm w-3/4"></div>
            <div className="h-64 bg-muted rounded-sm"></div>
            <div className="space-y-4">
              <div className="h-4 bg-muted rounded-sm"></div>
              <div className="h-4 bg-muted rounded-sm"></div>
              <div className="h-4 bg-muted rounded-sm w-2/3"></div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
            <p className="text-muted-foreground mb-6">The article you're looking for doesn't exist.</p>
            <Link to="/blog">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Handle different data structures between news_articles and content_pages
  const title = article.title;
  const content = article.content;
  const excerpt = article.excerpt;
  const rawFeaturedImage = article.featured_image_url;
  const featuredImage = (!rawFeaturedImage || isBrokenImageUrl(rawFeaturedImage) || rawFeaturedImage.startsWith('/assets'))
    ? getBlogFallbackImage(slug || '')
    : rawFeaturedImage;
  const publishedAt = isFromContentPages ? article.created_at : (article as any).published_at;
  const updatedAt = article.updated_at;
  const categories = isFromContentPages 
    ? ((article as any).keywords || []) 
    : ((article as any).categories || []);
  const tags = isFromContentPages 
    ? ((article as any).keywords || []) 
    : ((article as any).tags || []);
  const authorName = isFromContentPages 
    ? ((article as any).writer?.name || "Visas.Guide Editorial Team")
    : ((article as any).writer?.name || (article as any).author || "Visas.Guide Editorial Team");
  const writerId = (article as any).writer_id;
  const sourceName = isFromContentPages ? null : (article as any).source_name;

  const metaTitle = (isFromContentPages ? (article as any).meta_title : (article as any).seo_title) || `${title} | Visas.Guide Travel News`;
  const metaDescription = (isFromContentPages ? (article as any).meta_description : (article as any).seo_description) || excerpt || `Read about ${title} - Latest visa and travel news from Visas.Guide`;
  
  // Check if recently updated (within last 7 days)
  const isRecentlyUpdated = updatedAt && 
    (new Date().getTime() - new Date(updatedAt).getTime()) < 7 * 24 * 60 * 60 * 1000;

  const chip = "rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-bold";
  const eyebrow = "text-[13px] font-bold tracking-[1.5px] text-[#1458ff]";

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={metaTitle}
        description={metaDescription}
        canonical={`https://visas.guide/blog/${slug}`}
        ogType="article"
        seoIndex={(article as any).seo_index !== false}
        articlePublishedTime={publishedAt || undefined}
        articleModifiedTime={updatedAt}
        ogImage={featuredImage || undefined}
        keywords={[...tags, ...categories, "visa news", "travel news", "immigration updates"]}
      />

      <ArticleSchema
        title={title}
        description={metaDescription}
        url={`https://visas.guide/blog/${slug}`}
        imageUrl={featuredImage || undefined}
        datePublished={publishedAt || undefined}
        dateModified={updatedAt}
        authorName={authorName}
        keywords={[...tags, ...categories]}
        wordCount={content?.split(/\s+/).length}
      />

      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/blog" className="hover:text-white">Blog</Link> / <span className="text-white">{title.length > 48 ? title.substring(0, 48) + "..." : title}</span>
          </nav>
          <div className="text-sm font-bold uppercase tracking-[2px] text-[#5eead4]">{categories?.[0] || "News"}</div>
          <h1 className="m-0 max-w-[900px] text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">{title}</h1>
          {excerpt && <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">{excerpt}</p>}
          <div className="flex flex-wrap gap-2.5">
            {publishedAt && <span className={chip}>{formatDate(publishedAt)}</span>}
            {authorName && <span className={chip}>By {authorName}</span>}
            {sourceName && <span className={chip}>Source: {sourceName}</span>}
            {isRecentlyUpdated && <span className="rounded-full bg-[#d9f7ee] px-3 py-1.5 text-[13px] font-bold text-[#0b6b52]">Recently updated</span>}
          </div>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-8 px-5 md:px-6">
          <article className="min-w-0 flex-[2_1_600px] space-y-6">
            {featuredImage && (
              <img
                src={featuredImage}
                alt={`${title} - visa and travel news illustration`}
                className="w-full rounded-2xl"
                loading="lazy"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            )}
            <div className="rounded-2xl border border-[#e1e8f3] bg-white p-6 md:p-8">
              {content ? (
                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: formatArticleContent(content) }} />
              ) : (
                <p className="text-[#4a5a75]">Article content is not available. Please visit the original source for the full article.</p>
              )}
              {tags && tags.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-2 border-t border-[#e9eef6] pt-6">
                  {tags.map((tag: string, i: number) => (
                    <span key={i} className="rounded-full bg-[#eef3fc] px-3 py-1.5 text-[13px] font-semibold">{tag}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="box-border rounded-2xl border border-[#e1e8f3] bg-white p-[22px]">
              <div className={eyebrow}>CHECK YOUR ROUTE</div>
              <p className="mb-3.5 mt-2 text-base text-[#4a5a75]">Check the rule for your passport and destination.</p>
              <Link to="/visa-search" className="inline-block rounded-xl bg-[#1458ff] px-[22px] py-3.5 font-bold text-white">Open the Visa Checker</Link>
            </div>

            <div>
              <SocialShareButtons url={`https://visas.guide/blog/${slug}`} title={title} description={excerpt || undefined} />
            </div>
            <AuthorBio writerId={writerId} />
            <RelatedContent currentSlug={slug || ''} contentType="blog" country={categories?.[0]} />
          </article>

          <aside className="min-w-0 flex-[1_1_300px] space-y-5 lg:max-w-[340px] lg:sticky lg:top-6 lg:self-start">
            <div>
              <span className="mb-1 block text-center text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</span>
              <AffiliateBannerContainer position="sidebar-right" />
            </div>
            <NewsletterSignup variant="sidebar" />
            <AffiliateBannerContainer position="in-content" />
          </aside>
        </div>
      </section>

      {relatedArticles && relatedArticles.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-[1200px] px-5 md:px-6">
            <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px] md:text-[32px]">Related articles</h2>
            <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5">
              {relatedArticles.map((related) => (
                <Link key={related.id} to={`/blog/${related.slug}`} className="block overflow-hidden rounded-2xl border border-[#e1e8f3] bg-white">
                  {related.featured_image_url && (
                    <img src={related.featured_image_url} alt={related.title} loading="lazy" className="h-[140px] w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  )}
                  <div className="px-4 py-3.5">
                    <div className="line-clamp-2 font-bold">{related.title}</div>
                    {related.published_at && <div className="mt-1 text-sm text-[#4a5a75]">{formatDate(related.published_at)}</div>}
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

export default NewsArticle;
