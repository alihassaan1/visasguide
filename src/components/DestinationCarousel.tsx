import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useCountries } from "@/hooks/useSharedData";
import { HOME_DESTINATION_SLUGS, fetchDestinationCounts, type DestinationCounts } from "@/lib/home-destinations";

type Card = {
  slug: (typeof HOME_DESTINATION_SLUGS)[number];
  label: string;
  code: string;
  symbol: string;
  gradient: string;
  tint: string;
  symbolHeight: string;
};

// Colours and landmark silhouettes from the design. Counts are never stored here: they come from the database.
const CARDS: Card[] = [
  { slug: "united-arab-emirates", label: "UAE", code: "AE", symbol: "hd-burj", gradient: "linear-gradient(180deg,#f7c08a 0%,#c4673f 70%,#6b2f2a 100%)", tint: "rgba(60,20,20,.55)", symbolHeight: "84%" },
  { slug: "thailand", label: "Thailand", code: "TH", symbol: "hd-wat", gradient: "linear-gradient(180deg,#f9d77a 0%,#d98a2b 65%,#7a3b1d 100%)", tint: "rgba(70,30,10,.55)", symbolHeight: "84%" },
  { slug: "malaysia", label: "Malaysia", code: "MY", symbol: "hd-pet", gradient: "linear-gradient(180deg,#5b8bd8 0%,#22457f 65%,#0b1b2e 100%)", tint: "rgba(8,20,40,.6)", symbolHeight: "84%" },
  { slug: "singapore", label: "Singapore", code: "SG", symbol: "hd-mbs", gradient: "linear-gradient(180deg,#58c6d6 0%,#1b6f94 65%,#0b2a46 100%)", tint: "rgba(5,25,45,.6)", symbolHeight: "84%" },
  { slug: "france", label: "France", code: "FR", symbol: "hd-eif", gradient: "linear-gradient(180deg,#f6a56b 0%,#a8506b 60%,#3a2a6b 100%)", tint: "rgba(40,15,50,.55)", symbolHeight: "84%" },
  { slug: "japan", label: "Japan", code: "JP", symbol: "hd-fuji", gradient: "linear-gradient(180deg,#f2b3c9 0%,#b0638f 60%,#4a2a58 100%)", tint: "rgba(60,25,70,.5)", symbolHeight: "70%" },
];

const DestinationCarousel = () => {
  const { data: countries = [] } = useCountries();

  // Seeded on the server by the home route loader; falls back to head-only count queries in the browser.
  const { data: counts = {} } = useQuery<Record<string, DestinationCounts>>({
    queryKey: ["home-destination-counts"],
    enabled: countries.length > 0,
    staleTime: 6 * 60 * 60 * 1000,
    queryFn: async () => {
      const out: Record<string, DestinationCounts> = {};
      await Promise.all(
        HOME_DESTINATION_SLUGS.map(async (slug) => {
          const id = countries.find((c) => c.slug === slug)?.id;
          if (!id) return;
          const r = await fetchDestinationCounts(supabase, id);
          if (r) out[slug] = r;
        }),
      );
      return out;
    },
  });

  return (
    <section className="bg-white pt-11 pb-11 md:pt-[72px] md:pb-16" aria-label="Popular destinations">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <symbol id="hd-burj" viewBox="0 0 200 240"><path d="M10 240V190h18v-30h14v80zM158 240v-60h16v-24h16v84zM88 240V150l6-36 4-60 2-44 2 44 4 60 6 36v90z" /></symbol>
          <symbol id="hd-wat" viewBox="0 0 200 240"><path d="M30 240v-22h140v22zM46 218c0-40 16-62 54-70 38 8 54 30 54 70zM88 150c2-26 6-52 12-90 6 38 10 64 12 90zM98 62l2-34 2 34z" /></symbol>
          <symbol id="hd-pet" viewBox="0 0 200 240"><path d="M52 240V120l8-34 8-44 8 44 8 34v120zM108 240V120l8-34 8-44 8 44 8 34v120zM84 150h24v10H84z" /></symbol>
          <symbol id="hd-mbs" viewBox="0 0 200 240"><path d="M44 240 56 96h22l-6 144zM84 240 92 96h22l4 144zM124 240l12-144h22l12 144zM30 92h156l14-12-14-8H30z" /></symbol>
          <symbol id="hd-eif" viewBox="0 0 200 240"><path d="M60 240 92 96l6-76 2-12 2 12 6 76 32 144h-18l-22-84-22 84zM80 150h40v8H80z" /></symbol>
          <symbol id="hd-fuji" viewBox="0 0 200 240"><path d="M0 240 78 96h44l78 144z" /><path d="M78 96h44l-8 18-8-6-8 10-8-8-8 10z" fill="#fff" /></symbol>
        </defs>
      </svg>

      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-[-0.8px]">
              Popular destinations
            </h2>
            <p className="mt-2 mb-0 text-base md:text-[17px] text-[#4a5a75]">
              How many nationalities can enter visa free, and how many need a visa.
            </p>
          </div>
          <Link to="/countries" className="text-[15px] font-bold text-[#1458ff] hover:underline">
            View all {countries.length || 197} countries
          </Link>
        </div>

        <div className="mt-[30px] grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
          {CARDS.map((card) => {
            const n = counts[card.slug];
            const total = n ? n.free + n.alt + n.required : 0;
            const pct = (v: number) => (total ? `${(v / total) * 100}%` : "0%");
            return (
              <Link
                key={card.slug}
                to={`/countries/${card.slug}`}
                className="block rounded-[22px] overflow-hidden bg-white shadow-[0_8px_24px_rgba(15,31,61,.08)] hover:shadow-[0_12px_30px_rgba(15,31,61,.16)] transition-shadow"
              >
                <div className="relative h-[250px]" style={{ background: card.gradient, color: card.tint }}>
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#0f1f3d]">
                    {card.code}
                  </span>
                  <svg
                    viewBox="0 0 200 240"
                    className="absolute inset-x-0 bottom-0 w-full"
                    style={{ height: card.symbolHeight }}
                    fill="currentColor"
                    preserveAspectRatio="xMidYMax meet"
                    aria-hidden="true"
                  >
                    <use href={`#${card.symbol}`} />
                  </svg>
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,.6))]" />
                  <div className="absolute left-3.5 bottom-3 text-xl font-extrabold text-white">{card.label}</div>
                </div>
                <div className="px-4 pt-3.5 pb-4">
                  {n ? (
                    <>
                      <div className="text-[13px] text-[#4a5a75]">
                        <b className="text-[15px] text-[#0f1f3d]">{n.free}</b> visa free
                        <span className="mx-1">·</span>
                        {n.alt > 0 ? `${n.alt} e-visa or arrival` : `${n.required} need a visa`}
                      </div>
                      <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-[#e6ecf5]">
                        <span style={{ width: pct(n.free), background: "#22c3a0" }} />
                        <span style={{ width: pct(n.alt), background: "#fbbf24" }} />
                        <span style={{ width: pct(n.required), background: "#f87171" }} />
                      </div>
                    </>
                  ) : (
                    <div className="text-[13px] text-[#4a5a75]">See entry rules</div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-[18px] flex flex-wrap gap-x-[22px] gap-y-2 text-[13px] text-[#4a5a75]">
          <span><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#22c3a0] mr-1.5" />Visa free</span>
          <span><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#fbbf24] mr-1.5" />E-visa or on arrival</span>
          <span><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#f87171] mr-1.5" />Visa required</span>
          <span>Counts are read live from our database.</span>
        </div>
      </div>
    </section>
  );
};

export default DestinationCarousel;
