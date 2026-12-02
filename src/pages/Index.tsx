import { useCountries } from "@/hooks/useSharedData";
import HeroSection from "@/components/HeroSection";
import Footer from "@/components/Footer";
import HomeNewsletter from "@/components/HomeNewsletter";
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

      <main>
        <HeroSection />
        <LatestGuidesSection />
        <DestinationCarousel />

        <div className="bg-white py-8 empty:hidden">
          <AffiliateBannerContainer
            position="homepage-below-hero"
            showLabel
            className="mx-auto w-full max-w-[1200px] px-4 md:px-6"
          />
        </div>

        <HomeVideoSection />
        <HomeAccuracySection />
        <BrowseByCountry />
        <HomeNewsletter />
      </main>

      <Footer
        beforeFooter={
          <div className="bg-white py-8 empty:hidden">
            <AffiliateBannerContainer
              position="homepage-above-footer"
              showLabel
              className="mx-auto w-full max-w-[1200px] px-4 md:px-6"
            />
          </div>
        }
      />
    </div>
  );
};

export default Index;
