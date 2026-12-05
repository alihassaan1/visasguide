import { useCountriesWithStats } from "@/hooks/useSharedData";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import { Link, useSearchParams, useNavigate } from "@/lib/router-compat";
import { getCountryHeroImage } from "@/lib/country-hero-images";
import { countryCodeToFlagEmoji } from "@/lib/utils";
import { useState, useMemo } from "react";

const regions = ["All", "Europe", "Asia", "North America", "South America", "Africa", "Oceania", "Middle East"];

const Countries = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedRegion = searchParams.get("region") || "All";
  const [searchQuery, setSearchQuery] = useState("");

  const { data: allCountries, isLoading } = useCountriesWithStats();
  const countries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCountries.filter((c) =>
      (selectedRegion === "All" || c.continent === selectedRegion || c.region === selectedRegion) &&
      (!q || c.name.toLowerCase().includes(q))
    );
  }, [allCountries, selectedRegion, searchQuery]);

  const handleRegionChange = (region: string) => {
    navigate(region === "All" ? "/countries" : `/countries?region=${encodeURIComponent(region)}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={`Visa Requirements by Country | Browse ${allCountries.length} Destinations | visas.guide`}
        description={`Explore visa requirements for ${allCountries.length} destinations worldwide. Find entry rules, visa-free access, eVisa options and travel documentation for each country.`}
        canonical="https://visas.guide/countries"
        keywords={["visa destinations", "visa destination", "country visa requirements", "visa by country", "visa requirements by country", "travel visa requirements", "visa information", "country entry requirements", "international travel", "visa worldwide"]}
      />

      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb"><Link to="/" className="hover:text-white">Home</Link> / <span className="text-white">Countries</span></nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">DESTINATIONS</div>
          <h1 className="m-0 text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">Visa rules by destination</h1>
          <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">Pick a country to see who can enter, who needs a visa and what changed recently.</p>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search a country"
            aria-label="Search a country"
            className="h-[52px] w-full max-w-[460px] rounded-xl border border-[#d6deec] bg-white px-[18px] text-base outline-none focus:border-[#1458ff]"
          />
          <div className="mt-3.5 flex flex-wrap gap-2">
            {regions.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRegionChange(r)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${selectedRegion === r ? "bg-[#1458ff] text-white" : "bg-[#eef3fc] text-[#0f1f3d]"}`}
              >
                {r}
              </button>
            ))}
          </div>

          {isLoading ? (
            <p className="py-16 text-center text-[#4a5a75]">Loading countries...</p>
          ) : countries.length === 0 ? (
            <p className="py-16 text-center text-[#4a5a75]">No countries found.</p>
          ) : (
            <div className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-5">
              {countries.map((c) => (
                <Link key={c.id} to={`/countries/${c.slug}`} className="block overflow-hidden rounded-2xl border border-[#e1e8f3] bg-white transition-shadow hover:shadow-md">
                  <img
                    src={getCountryHeroImage(c.slug)}
                    alt={`${c.name}`}
                    loading="lazy"
                    width={520}
                    height={300}
                    className="h-[150px] w-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }}
                  />
                  <div className="px-[18px] py-4">
                    <div className="truncate text-lg font-bold">{c.flag_emoji || countryCodeToFlagEmoji(c.code) || ""} {c.name}</div>
                    <div className="mt-1 truncate text-sm text-[#4a5a75]">{c.region || c.continent}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <p className="mt-6 text-center text-sm text-[#4a5a75]">{countries.length} {countries.length === 1 ? "country" : "countries"}</p>
        </div>
      </section>

      <section className="bg-white py-8">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <div className="mb-1.5 text-right text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</div>
          <AffiliateBannerContainer position="in-content" />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Countries;
