import { useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useCountries } from "@/hooks/useSharedData";

const CONTINENT_ORDER = ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"];
const SHOWN = 11;

const BrowseByCountry = () => {
  const { data: countries = [] } = useCountries();
  const [active, setActive] = useState("Europe");

  const byContinent = useMemo(() => {
    const map = new Map<string, typeof countries>();
    for (const c of countries) {
      const key = c.continent || "Other";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }
    for (const list of map.values()) list.sort((a, b) => a.name.localeCompare(b.name));
    return map;
  }, [countries]);

  const tabs = CONTINENT_ORDER.filter((c) => byContinent.has(c));
  const current = tabs.includes(active) ? active : tabs[0];
  const list = (current ? byContinent.get(current) : undefined) || [];

  if (!countries.length) return null;

  const tile = "rounded-xl px-4 py-3.5 text-[15px] font-semibold";

  return (
    <section className="bg-[#f4f8ff] py-11 md:py-[72px]" aria-label="Browse by country">
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
        <h2 className="m-0 text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-[-0.8px]">
          Browse by country
        </h2>
        <div className="mt-[22px] flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Continents">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={t === current}
              onClick={() => setActive(t)}
              className={`rounded-full px-[18px] py-2.5 text-sm transition-colors ${
                t === current
                  ? "bg-[#0f1f3d] text-white font-bold"
                  : "bg-white border border-[#d6deec] font-semibold text-[#0f1f3d] hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-[22px] grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
          {list.slice(0, SHOWN).map((c) => (
            <Link
              key={c.id}
              to={`/countries/${c.slug}`}
              className={`${tile} bg-white border border-[#e1e8f3] hover:border-[#1458ff] hover:text-[#1458ff] transition-colors truncate`}
            >
              {c.name}
            </Link>
          ))}
          <Link to="/countries" className={`${tile} bg-[#eef3fc] font-bold text-[#1458ff] hover:bg-[#e3ebfa]`}>
            View all {current} ({list.length})
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BrowseByCountry;
