import { Play, Youtube } from "lucide-react";
import { useSiteSetting } from "@/hooks/useSharedData";

const FALLBACK_CHANNEL = "https://www.youtube.com/@Visas_Guide";

const SERIES = [
  { title: "Rule change alerts", text: "What changed and who is affected." },
  { title: "Passport Power", text: "Each passport with its map and ranking." },
  { title: "Country visa rules", text: "One country, one short video." },
  { title: "How to apply", text: "Steps, documents and fees." },
];

const HomeVideoSection = () => {
  const social = useSiteSetting<{ youtube?: string }>("social_links");
  const channel = social?.youtube?.trim() || FALLBACK_CHANNEL;
  const channelUrl = /^https?:\/\//i.test(channel) ? channel : `https://${channel}`;

  return (
    <section className="py-10 md:py-14 bg-slate-50" aria-label="Videos">
      <div className="container mx-auto px-4">
        <div className="rounded-3xl bg-[#0b1b2e] text-white overflow-hidden grid md:grid-cols-2">
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Watch visas.guide videos on YouTube"
            className="relative min-h-[220px] md:min-h-[320px] bg-gradient-to-br from-[#10305a] to-[#1b4a8a] flex items-center justify-center group"
          >
            <span className="absolute left-6 top-5 text-sm font-bold tracking-wider text-teal-300">
              visas<span className="text-white">.guide</span>
            </span>
            <span className="absolute left-6 bottom-6 right-6 text-2xl md:text-3xl font-extrabold leading-tight">
              Which visa do you need?
            </span>
            <span className="h-16 w-16 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
              <Play className="h-7 w-7 fill-current ml-1" />
            </span>
          </a>
          <div className="p-6 md:p-10 flex flex-col justify-center">
            <p className="text-xs font-bold tracking-[0.18em] text-teal-300 uppercase">Watch</p>
            <h2 className="mt-2 text-2xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Visa rules, explained in a minute
            </h2>
            <p className="mt-3 text-slate-300 text-base md:text-lg">
              Short videos on rule changes, passports and how to apply. New explainers when visa rules change.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`${channelUrl}?sub_confirmation=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 transition-colors px-5 py-3 font-extrabold text-amber-950"
              >
                <Youtube className="h-5 w-5" />
                Subscribe on YouTube
              </a>
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-xl border border-white/30 hover:bg-white/10 transition-colors px-5 py-3 font-bold"
              >
                All videos
              </a>
            </div>
          </div>
        </div>

        <h3 className="mt-8 text-lg font-extrabold tracking-tight">Watch by series</h3>
        <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {SERIES.map((s) => (
            <a
              key={s.title}
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-white border p-4 hover:shadow-md transition-shadow"
            >
              <div className="font-bold">{s.title}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.text}</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeVideoSection;
