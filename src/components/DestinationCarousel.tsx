import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { HOME_DESTINATION_SLUGS } from "@/lib/home-destinations";

// Destination photos
const uaeImg = "https://cdn.visas.guide/assets/destinations/uae.jpg";
const thailandImg = "https://cdn.visas.guide/assets/destinations/thailand.jpg";
const indonesiaImg = "https://cdn.visas.guide/assets/destinations/indonesia.jpg";
const malaysiaImg = "https://cdn.visas.guide/assets/destinations/malaysia.jpg";
const singaporeImg = "https://cdn.visas.guide/assets/destinations/singapore.jpg";
const franceImg = "https://cdn.visas.guide/assets/destinations/france.jpg";
const japanImg = "https://cdn.visas.guide/assets/destinations/japan.jpg";

// Top travel destinations ranked by international arrivals/travel volume.
// Visa-free counts are NOT stored here: they come from the database.
const topDestinations = [
  { name: "United Arab Emirates", slug: "united-arab-emirates", image: uaeImg },
  { name: "Thailand", slug: "thailand", image: thailandImg },
  { name: "Indonesia", slug: "indonesia", image: indonesiaImg },
  { name: "Malaysia", slug: "malaysia", image: malaysiaImg },
  { name: "Singapore", slug: "singapore", image: singaporeImg },
  { name: "France", slug: "france", image: franceImg },
  { name: "Japan", slug: "japan", image: japanImg },
  { name: "Turkey", slug: "turkey", image: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=400&h=500&fit=crop&q=80" },
  { name: "Italy", slug: "italy", image: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=400&h=500&fit=crop&q=80" },
  { name: "Spain", slug: "spain", image: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&h=500&fit=crop&q=80" },
  { name: "United Kingdom", slug: "united-kingdom", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&h=500&fit=crop&q=80" },
  { name: "United States", slug: "united-states", image: "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?w=400&h=500&fit=crop&q=80" },
];

// Default travel image
const defaultImage = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=500&fit=crop&q=80";

const DestinationCarousel = () => {
  const { data: countries = [] } = useCountries();

  // Seeded on the server by the home route loader; falls back to head-only count queries in the browser.
  const { data: counts = {} } = useQuery<Record<string, number>>({
    queryKey: ["home-destination-counts"],
    enabled: countries.length > 0,
    staleTime: 6 * 60 * 60 * 1000,
    queryFn: async () => {
      const out: Record<string, number> = {};
      await Promise.all(
        HOME_DESTINATION_SLUGS.map(async (slug) => {
          const id = countries.find((c) => c.slug === slug)?.id;
          if (!id) return;
          const r = await supabase
            .from("visa_requirements")
            .select("id", { count: "exact", head: true })
            .eq("to_country_id", id)
            .eq("requirement_type", "visa_free");
          if (!r.error && typeof r.count === "number") out[slug] = r.count;
        }),
      );
      return out;
    },
  });

  return (
    <section className="py-10 md:py-14 bg-background" aria-label="Popular destinations">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
              Popular destinations
            </h2>
            <p className="text-muted-foreground mt-1">
              Most visited countries. Numbers show how many passports can enter visa free.
            </p>
          </div>
          <Link
            to="/countries"
            className="hidden sm:flex items-center text-primary hover:text-primary/80 font-semibold text-sm group"
          >
            View all
            <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
          {topDestinations.map((destination, index) => {
            const n = counts[destination.slug];
            return (
              <Link key={destination.slug} to={`/countries/${destination.slug}`} className="block group">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                  <img
                    src={destination.image}
                    alt={`${destination.name} travel destination`}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = defaultImage;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="bg-white/15 backdrop-blur-md text-white text-[11px] font-medium px-2 py-0.5 rounded-full border border-white/20">
                      #{index + 1}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                    <h3 className="text-white font-bold text-sm md:text-lg leading-tight mb-1">
                      {destination.name}
                    </h3>
                    <p className="text-white/85 text-[11px] md:text-xs">
                      {typeof n === "number" ? `${n} passports visa free` : "See entry rules"}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <Link
          to="/countries"
          className="sm:hidden flex items-center justify-center text-primary hover:text-primary/80 font-semibold text-sm mt-6 group"
        >
          View all countries
          <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
};

export default DestinationCarousel;
