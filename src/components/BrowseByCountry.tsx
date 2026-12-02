import { useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useCountries } from "@/hooks/useSharedData";

const CONTINENT_ORDER = ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"];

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
    return map;
  }, [countries]);

  const tabs = CONTINENT_ORDER.filter((c) => byContinent.has(c));
  const current = tabs.includes(active) ? active : tabs[0];
  const list = (current ? byContinent.get(current) : undefined) || [];

  if (!countries.length) return null;

  return (
    <section className="py-10 md:py-14 bg-slate-50" aria-label="Browse by country">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Browse by country</h2>
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Continents">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={t === current}
              onClick={() => setActive(t)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                t === current ? "bg-blue-600 text-white" : "bg-white border hover:bg-muted"
              }`}
            >
              {t} <span className="opacity-70 font-semibold">{byContinent.get(t)?.length}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {list.map((c) => (
            <Link
              key={c.id}
              to={`/countries/${c.slug}`}
              className="flex items-center gap-2 rounded-xl bg-white border px-3 py-3 text-sm font-semibold hover:shadow-sm hover:text-primary transition-colors"
            >
              <span className="font-emoji">{c.flag_emoji}</span>
              <span className="truncate">{c.name}</span>
            </Link>
          ))}
        </div>
        <Link to="/countries" className="inline-block mt-5 text-primary font-semibold text-sm hover:underline">
          See all {countries.length} countries
        </Link>
      </div>
    </section>
  );
};

export default BrowseByCountry;
