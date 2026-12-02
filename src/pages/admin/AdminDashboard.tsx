import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/lib/router-compat";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type RangeKey = "7d" | "30d" | "90d";
const RANGE_DAYS: Record<RangeKey, number> = { "7d": 7, "30d": 30, "90d": 90 };
const RANGE_LABEL: Record<RangeKey, string> = { "7d": "7 days", "30d": "30 days", "90d": "90 days" };

const daysAgoISO = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
const fmt = (n: number) => n.toLocaleString("en-US");

const pctDelta = (current: number, previous: number) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};

const countEvents = async (type: string, fromISO: string, toISO?: string) => {
  let q = supabase
    .from("analytics_events")
    .select("*", { count: "exact", head: true })
    .eq("event_type", type)
    .gte("created_at", fromISO);
  if (type === "page_view") q = q.eq("is_bot", false);
  if (toISO) q = q.lt("created_at", toISO);
  const { count } = await q;
  return count || 0;
};

const head = (table: string, filter?: (q: any) => any) => {
  let q: any = (supabase as any).from(table).select("id", { count: "exact", head: true });
  if (filter) q = filter(q);
  return q.then((r: { count: number | null }) => r.count || 0);
};

function Delta({ current, previous }: { current?: number; previous?: number }) {
  if (current === undefined || previous === undefined) return <Skeleton className="mt-2 h-4 w-24" />;
  const pct = pctDelta(current, previous);
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  const color = pct > 0 ? "text-emerald-600" : pct < 0 ? "text-red-600" : "text-[#5b6b85]";
  return (
    <div className={`mt-2 flex items-center gap-1 text-xs font-semibold ${color}`}>
      <Icon className="h-3.5 w-3.5" />
      {pct > 0 ? "+" : ""}
      {pct}% <span className="font-normal text-[#5b6b85]">vs previous period</span>
    </div>
  );
}

function Stat({ label, value, note, children }: { label: string; value?: number; note?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#e1e8f3] bg-white p-5 shadow-[0_6px_18px_rgba(15,31,61,.05)]">
      <div className="text-[13px] font-semibold text-[#5b6b85]">{label}</div>
      {value === undefined ? (
        <Skeleton className="mt-2 h-9 w-24" />
      ) : (
        <div className="mt-1 text-[32px] font-extrabold leading-tight tracking-tight">{fmt(value)}</div>
      )}
      {note && <div className="mt-1 text-xs text-[#5b6b85]">{note}</div>}
      {children}
    </div>
  );
}

export default function AdminDashboard() {
  const [range, setRange] = useState<RangeKey>("30d");
  const days = RANGE_DAYS[range];
  const from = useMemo(() => daysAgoISO(days), [days]);
  const prevFrom = useMemo(() => daysAgoISO(days * 2), [days]);

  const { data: totals } = useQuery({
    queryKey: ["admin-totals"],
    staleTime: 60_000,
    queryFn: async () => {
      const [pages, routes, countries, subs] = await Promise.all([
        head("content_pages", (q) => q.eq("is_published", true)),
        head("visa_requirements"),
        head("countries"),
        head("newsletter_subscribers", (q) => q.eq("is_active", true)),
      ]);
      return { pages, routes, countries, subs };
    },
  });

  const { data: period } = useQuery({
    queryKey: ["admin-period", range],
    staleTime: 60_000,
    queryFn: async () => {
      const [views, viewsPrev, clicks, clicksPrev, subs, subsPrev] = await Promise.all([
        countEvents("page_view", from),
        countEvents("page_view", prevFrom, from),
        countEvents("affiliate_click", from),
        countEvents("affiliate_click", prevFrom, from),
        head("newsletter_subscribers", (q) => q.gte("created_at", from)),
        head("newsletter_subscribers", (q) => q.gte("created_at", prevFrom).lt("created_at", from)),
      ]);
      return { views, viewsPrev, clicks, clicksPrev, subs, subsPrev };
    },
  });

  // One point per day (or per week for 90 days)
  const buckets = useMemo(() => {
    const step = days > 30 ? 7 : 1;
    const n = Math.ceil(days / step);
    return Array.from({ length: n }, (_, i) => {
      const start = new Date(Date.now() - (n - i) * step * 86400000);
      const end = new Date(Date.now() - (n - i - 1) * step * 86400000);
      return {
        label: start.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
        s: start.toISOString(),
        e: end.toISOString(),
      };
    });
  }, [days]);

  const { data: traffic = [], isLoading: trafficLoading } = useQuery({
    queryKey: ["admin-traffic", range],
    staleTime: 60_000,
    queryFn: () =>
      Promise.all(
        buckets.map(async (b) => ({ label: b.label, views: await countEvents("page_view", b.s, b.e) })),
      ),
  });

  const { data: topPages } = useQuery({
    queryKey: ["admin-top-pages"],
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("content_pages")
        .select("id, title, slug, view_count")
        .eq("is_published", true)
        .order("view_count", { ascending: false })
        .limit(8);
      return data || [];
    },
  });

  const { data: todo } = useQuery({
    queryKey: ["admin-todo"],
    staleTime: 60_000,
    queryFn: async () => {
      const [noMeta, noImage, drafts] = await Promise.all([
        head("content_pages", (q) => q.eq("is_published", true).is("meta_description", null)),
        head("content_pages", (q) => q.eq("is_published", true).is("featured_image_url", null)),
        head("content_pages", (q) => q.eq("is_published", false)),
      ]);
      return { noMeta, noImage, drafts };
    },
  });

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[28px] font-extrabold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-[15px] text-[#4a5a75]">What is on the site and how it is doing.</p>
        </div>
        <div className="inline-flex rounded-xl border border-[#d6deec] bg-white p-1" role="group" aria-label="Date range">
          {(Object.keys(RANGE_DAYS) as RangeKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setRange(k)}
              aria-pressed={range === k}
              className={`rounded-lg px-4 py-1.5 text-sm font-bold transition-colors ${
                range === k ? "bg-[#0f1f3d] text-white" : "text-[#0f1f3d] hover:bg-[#f4f8ff]"
              }`}
            >
              {RANGE_LABEL[k]}
            </button>
          ))}
        </div>
      </div>

      <section aria-label="Site contents" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Published pages" value={totals?.pages} />
        <Stat label="Visa routes stored" value={totals?.routes} />
        <Stat label="Countries" value={totals?.countries} />
        <Stat label="Newsletter subscribers" value={totals?.subs} note="Active" />
      </section>

      <section aria-label="Activity" className="grid gap-4 md:grid-cols-3">
        <Stat label={`Page views, ${RANGE_LABEL[range]}`} value={period?.views} note="Human visitors only">
          <Delta current={period?.views} previous={period?.viewsPrev} />
        </Stat>
        <Stat label={`Affiliate clicks, ${RANGE_LABEL[range]}`} value={period?.clicks}>
          <Delta current={period?.clicks} previous={period?.clicksPrev} />
        </Stat>
        <Stat label={`New subscribers, ${RANGE_LABEL[range]}`} value={period?.subs}>
          <Delta current={period?.subs} previous={period?.subsPrev} />
        </Stat>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#e1e8f3] bg-white p-5 lg:col-span-2" aria-label="Traffic">
          <h2 className="m-0 text-lg font-bold">Page views</h2>
          <p className="mt-1 mb-4 text-sm text-[#5b6b85]">
            {days > 30 ? "Per week" : "Per day"}, last {RANGE_LABEL[range]}
          </p>
          <div className="h-[260px]">
            {trafficLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={traffic} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1458ff" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#1458ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e9eef6" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5b6b85" }} tickLine={false} axisLine={false} minTickGap={24} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5b6b85" }} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="views" stroke="#1458ff" strokeWidth={2.5} fill="url(#viewsFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e1e8f3] bg-white p-5" aria-label="To do">
          <h2 className="m-0 text-lg font-bold">To do</h2>
          <p className="mt-1 mb-3 text-sm text-[#5b6b85]">Quick fixes that help search results.</p>
          {[
            { n: todo?.noMeta, label: "Published pages without a meta description", to: "/admin/seo" },
            { n: todo?.noImage, label: "Published pages without an image", to: "/admin/content" },
            { n: todo?.drafts, label: "Unpublished drafts", to: "/admin/content" },
          ].map((r) => (
            <Link key={r.label} to={r.to} className="flex items-center justify-between gap-3 border-t border-[#e9eef6] py-3 text-sm hover:text-[#1458ff]">
              <span>{r.label}</span>
              <span className="rounded-full bg-[#eef3fc] px-2.5 py-0.5 text-xs font-bold text-[#0f1f3d]">
                {r.n === undefined ? "..." : fmt(r.n)}
              </span>
            </Link>
          ))}
          <Link to="/admin/seo" className="mt-3 inline-block text-sm font-bold text-[#1458ff] hover:underline">
            Open SEO health
          </Link>
        </section>
      </div>

      <section className="rounded-2xl border border-[#e1e8f3] bg-white p-5" aria-label="Top pages">
        <h2 className="m-0 text-lg font-bold">Most viewed pages</h2>
        <p className="mt-1 mb-3 text-sm text-[#5b6b85]">All time, published content pages.</p>
        <div className="divide-y divide-[#e9eef6]">
          {(topPages || []).map((p, i) => (
            <div key={p.id} className="flex items-center gap-4 py-3">
              <span className="w-6 text-sm font-bold text-[#8a98b0]">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold">{p.title}</div>
                <div className="truncate text-xs text-[#5b6b85]">/{p.slug}</div>
              </div>
              <div className="text-right">
                <div className="text-[15px] font-bold">{fmt(p.view_count || 0)}</div>
                <div className="text-[11px] uppercase tracking-wide text-[#8a98b0]">views</div>
              </div>
            </div>
          ))}
          {topPages && topPages.length === 0 && <p className="py-3 text-sm text-[#5b6b85]">No pages yet.</p>}
        </div>
      </section>
    </div>
  );
}
