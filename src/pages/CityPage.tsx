import { useParams, Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import SEOHead from "@/components/SEOHead";
import NewsletterSignup from "@/components/NewsletterSignup";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import TouristAttractionSchema from "@/components/TouristAttractionSchema";
import VisaRecap from "@/components/VisaRecap";
import GetYourGuideWidget from "@/components/GetYourGuideWidget";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";

const CityPage = () => {
  const { countrySlug, citySlug } = useParams<{ countrySlug: string; citySlug: string }>();
  

  // Fetch city data
  const { data: city, isLoading: cityLoading } = useQuery({
    queryKey: ['city', citySlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cities')
        .select(`
          *,
          country:countries(id, name, slug, flag_emoji, code)
        `)
        .eq('slug', citySlug)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!citySlug
  });


  // Increment view count
  useEffect(() => {
    if (city?.id) {
      void supabase.rpc('increment_city_view_count', { p_city_id: city.id }).then(({ error }) => {
        if (error) console.error('City view tracking failed', error);
      });

    }
  }, [city?.id]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
    return num.toString();
  };

  if (cityLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-64 bg-muted rounded-xl"></div>
            <div className="h-8 bg-muted rounded-sm w-1/3"></div>
            <div className="h-48 bg-muted rounded-sm"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!city) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <h1 className="text-2xl font-bold mb-4">City Not Found</h1>
            <p className="text-muted-foreground mb-6">The city you're looking for doesn't exist in our database.</p>
            <Link to={`/countries/${countrySlug}`}>
              <span className="inline-flex items-center gap-2 rounded-xl border border-[#d6deec] px-4 py-2.5 font-semibold">
                <ArrowLeft className="h-4 w-4" />
                Back to Country
              </span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const metaTitle = city.meta_title || `${city.name}, ${city.country?.name} - Tours, Activities & Travel Guide`;
  const metaDescription = city.meta_description || 
    `Discover the best tours and activities in ${city.name}, ${city.country?.name}. Book experiences, explore attractions, and plan your perfect trip.`;


  const cardCls = "box-border rounded-2xl border border-[#e1e8f3] bg-white p-[22px]";
  const eyebrowCls = "text-[13px] font-bold tracking-[1.5px] text-[#1458ff]";
  const countryName = city.country?.name || "";
  const essentials = [
    { title: "Best time to visit", text: city.best_time_to_visit },
    { title: "Safety tips", text: city.safety_tips },
    { title: "Getting around", text: city.getting_around },
  ].filter((e) => e.text);
  const facts = [
    { label: "Country", value: countryName },
    { label: "Status", value: city.is_capital ? "Capital city" : null },
    { label: "Population", value: city.population ? formatNumber(city.population) : null },
    { label: "Best time", value: city.best_time_to_visit ? city.best_time_to_visit.split(",")[0] : null },
  ].filter((f) => f.value) as { label: string; value: string }[];

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={metaTitle}
        description={metaDescription}
        canonical={`https://visas.guide/${city.country?.slug}/${city.slug}`}
        keywords={[`${city.name} tours`, `${city.name} activities`, `things to do in ${city.name}`, `${city.name} travel guide`, city.country?.name || '']}
      />
      <TouristAttractionSchema
        name={city.name}
        description={city.description || `Discover tours and activities in ${city.name}, ${city.country?.name}`}
        image={city.hero_image_url ?? undefined}
        address={{ city: city.name, country: city.country?.name || '' }}
        url={`https://visas.guide/${city.country?.slug}/${city.slug}`}
        attractions={city.attractions || []}
      />

      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/countries" className="hover:text-white">Countries</Link> / <Link to={`/countries/${city.country?.slug}`} className="hover:text-white">{countryName}</Link> / <span className="text-white">{city.name}</span>
          </nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">CITY GUIDE</div>
          <h1 className="m-0 text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">{city.name} travel and visa guide</h1>
          <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">What to know before you go, with the entry rules for {countryName}.</p>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-8 px-5 md:px-6">
          <div className="min-w-0 flex-[2_1_600px] space-y-8">
            {city.country?.id && (
              <VisaRecap countryId={city.country.id} countrySlug={city.country.slug} countryName={city.country.name} />
            )}

            {city.description && (
              <div className={cardCls}>
                <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">About {city.name}</h2>
                <p className="mb-0 mt-3 text-[17px] leading-[1.75] text-[#2c3c58]">{city.description}</p>
              </div>
            )}

            {essentials.length > 0 && (
              <div className="grid gap-4">
                {essentials.map((e) => (
                  <div key={e.title} className={cardCls}>
                    <div className={eyebrowCls}>{e.title.toUpperCase()}</div>
                    <p className="mb-0 mt-2 text-base leading-[1.7] text-[#2c3c58]">{e.text}</p>
                  </div>
                ))}
              </div>
            )}

            {city.attractions && city.attractions.length > 0 && (
              <div>
                <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px]">Top attractions in {city.name}</h2>
                <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-3">
                  {city.attractions.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-[14px] border border-[#e1e8f3] bg-white px-[18px] py-[15px] text-[15px] font-semibold">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef3fc] text-sm font-bold text-[#1458ff]">{i + 1}</span>
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <GetYourGuideWidget cityId={city.id} countryId={city.country?.id} numberOfItems={6} />

            {city.gallery_images && city.gallery_images.length > 0 && (
              <div>
                <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px]">Photos</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {city.gallery_images.slice(0, 6).map((img, index) => (
                    <img key={index} src={img} alt={`${city.name} photo ${index + 1}`} loading="lazy" className="aspect-video w-full rounded-xl object-cover" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="min-w-0 flex-[1_1_300px] space-y-5 lg:max-w-[340px] lg:self-start">
            <div className={cardCls}>
              <div className={`${eyebrowCls} mb-2`}>{city.name.toUpperCase()} AT A GLANCE</div>
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-4 border-t border-[#e9eef6] py-2.5 text-[15px]">
                  <span className="text-[#4a5a75]">{f.label}</span><b className="text-right">{f.value}</b>
                </div>
              ))}
              <Link to={`/countries/${city.country?.slug}`} className="mt-4 inline-block rounded-xl border border-[#d6deec] bg-white px-4 py-3 text-[15px] font-bold">View the {countryName} guide</Link>
            </div>
            <div>
              <span className="mb-1 block text-center text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</span>
              <AffiliateBannerContainer position="sidebar-right" />
            </div>
            <NewsletterSignup variant="sidebar" />
          </aside>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-5 py-6 md:px-6">
        <AffiliateDisclosure />
      </div>

      <Footer />
    </div>
  );
};

export default CityPage;
