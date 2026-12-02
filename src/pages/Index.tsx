import { useCountries } from "@/hooks/useSharedData";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import SEOHead from "@/components/SEOHead";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import DestinationCarousel from "@/components/DestinationCarousel";
import LatestGuidesSection from "@/components/LatestGuidesSection";
import HomeVideoSection from "@/components/HomeVideoSection";
import HomeAccuracySection from "@/components/HomeAccuracySection";
import BrowseByCountry from "@/components/BrowseByCountry";
import OrganizationSchema from "@/components/OrganizationSchema";
import SiteNavigationSchema from "@/components/SiteNavigationSchema";
import { CURRENT_YEAR } from "@/lib/constants";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";

const Index = () => {
  const { data: countries = [] } = useCountries();
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`Visa Guide ${CURRENT_YEAR} — Travel Visa Requirements & eVisa Info | Visas.Guide`}
        description={`Visa requirements, entry rules, eVisa options and travel guides for ${countries.length || "all"} countries.`}
        canonical="https://visas.guide/"
        keywords={[
          "visa guide",
          "travel visa requirements",
          "visa requirements",
          "visa destinations",
          "visa destination",
          "visa map",
          "visamap",
          "visa worldwide",
          "visa list",
          "visa list by country",
          "visa requirements by country",
          "visa-free countries",
          "evisa",
          "passport information",
          "travel documentation",
          "visa application guide",
          "schengen visa",
          "tourist visa",
          "business visa",
          "global visa processing times",
          "passport index",
          "passport ranking",
          "passport rankings",
          "world passport rankings",
          "passport power ranking",
        ]}
      />
      <AnalyticsTracker />
      <OrganizationSchema />
      <SiteNavigationSchema />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Visas Guide",
            description: "Complete visa information and requirements for global travel",
            url: "https://visas.guide",
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: "https://visas.guide/search?q={search_term_string}",
              },
              "query-input": "required name=search_term_string",
            },
            publisher: {
              "@type": "Organization",
              name: "Visas Guide",
              description: "Trusted visa information platform for travelers worldwide",
            },
          }),
        }}
      />

      <Header />

      <main>
        <HeroSection />
        <LatestGuidesSection />
        <DestinationCarousel />

        <AffiliateBannerContainer position="homepage-below-hero" className="container mx-auto px-4 py-6" />

        <HomeVideoSection />
        <HomeAccuracySection />
        <BrowseByCountry />

        <div className="container mx-auto px-4">
          <div className="py-12">
            <NewsletterSignup variant="default" />
          </div>
        </div>

        <div className="container mx-auto px-4 pb-6">
          <AffiliateBannerContainer position="horizontal-banner" />
        </div>
      </main>

      <Footer beforeFooter={<AffiliateBannerContainer position="homepage-above-footer" className="container mx-auto px-4 py-6" />} />
    </div>
  );
};

export default Index;
