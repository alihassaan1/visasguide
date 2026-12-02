import { useSiteSetting } from "@/hooks/useSharedData";

const FALLBACK_CHANNEL = "https://www.youtube.com/@Visas_Guide";

const PLAY = <path d="M8 5v14l11-7z" />;

const SERIES = [
  { chip: "RULE CHANGE ALERT", big: "Rule changes", title: "What changed and who is affected", bg: "linear-gradient(135deg,#7a2d26,#0b1b2e)" },
  { chip: "PASSPORT POWER", big: "Passport power", title: "Where does each passport take you?", bg: "linear-gradient(135deg,#1c3f78,#0b1b2e)" },
  { chip: "ENTERING", big: "Entering a country", title: "What you need to know before you go", bg: "linear-gradient(135deg,#0b6b6b,#0b1b2e)" },
  { chip: "MYTH OR FACT", big: "Myth or fact?", title: "Visa rumours, checked against official sources", bg: "linear-gradient(135deg,#5a3a8a,#0b1b2e)" },
];

const HomeVideoSection = () => {
  const social = useSiteSetting<{ youtube?: string }>("social_links");
  const channel = social?.youtube?.trim() || FALLBACK_CHANNEL;
  const channelUrl = /^https?:\/\//i.test(channel) ? channel : `https://${channel}`;
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <section className="bg-[#0b1b2e] text-white py-11 md:py-[72px]" aria-label="Videos">
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
        <div className="flex flex-wrap items-center gap-12">
          <a
            href={channelUrl}
            {...ext}
            aria-label="Watch visas.guide videos on YouTube"
            className="block flex-[1_1_560px] max-w-[660px] min-w-0"
          >
            <div className="relative aspect-video overflow-hidden rounded-[20px] border border-white/15 bg-[radial-gradient(700px_400px_at_80%_0%,#173a66,#0b1b2e)] flex flex-col justify-center px-[18px] md:px-11">
              <div className="absolute top-[22px] left-7 flex items-center gap-2 text-[22px] font-bold">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4" ry="9.5" /><path d="M2.5 12h19" />
                </svg>
                <span>visas<span className="text-[#60a5fa]">.guide</span></span>
              </div>
              <div className="text-[22px] md:text-[44px] max-w-[200px] md:max-w-[380px] font-extrabold leading-[1.1] tracking-[-1px]">
                Which visa do you <span className="text-[#fbbf24]">need?</span>
              </div>
              <div className="absolute right-3.5 bottom-3.5 md:right-7 md:bottom-[26px] h-[52px] w-[52px] md:h-[76px] md:w-[76px] rounded-full bg-[#fbbf24] flex items-center justify-center">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="#0b1b2e" aria-hidden="true">{PLAY}</svg>
              </div>
            </div>
          </a>

          <div className="flex flex-[1_1_360px] flex-col gap-[18px] min-w-0">
            <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">WATCH</div>
            <h2 className="m-0 text-[26px] md:text-[38px] leading-[1.15] font-extrabold tracking-[-0.8px]">
              Visa rules, explained in a minute
            </h2>
            <p className="m-0 text-[17px] leading-[1.6] text-[#c3d0e4]">
              Follow our short videos on visa rule changes, passports and how to apply.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`${channelUrl}${channelUrl.includes("?") ? "&" : "?"}sub_confirmation=1`}
                {...ext}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#fbbf24] hover:bg-[#f5b50f] transition-colors px-[26px] py-[15px] text-base font-extrabold text-[#0b1b2e]"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#0b1b2e" aria-hidden="true">{PLAY}</svg>
                Subscribe on YouTube
              </a>
              <a
                href={channelUrl}
                {...ext}
                className="rounded-xl border border-white/35 hover:bg-white/10 transition-colors px-6 py-[15px] text-base font-bold"
              >
                All videos
              </a>
            </div>
            <div className="text-[13px] text-[#9fb2cc]">New explainers when visa rules change.</div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
          <h3 className="m-0 text-2xl font-extrabold tracking-[-0.4px]">Watch by series</h3>
          <a href={channelUrl} {...ext} className="text-[15px] font-bold text-[#5eead4] hover:underline">
            See all series
          </a>
        </div>
        <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
          {SERIES.map((s) => (
            <a key={s.chip} href={channelUrl} {...ext} className="block">
              <div
                className="relative aspect-video overflow-hidden rounded-2xl flex items-center justify-center text-center p-4"
                style={{ background: s.bg }}
              >
                <span className="absolute top-2.5 left-2.5 rounded-full border border-white/30 bg-white/[0.14] px-2.5 py-[3px] text-[11px] font-bold tracking-[.5px] text-white">
                  {s.chip}
                </span>
                <span className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.5px] text-white">{s.big}</span>
              </div>
              <div className="mt-3 text-base font-bold leading-[1.35] text-white">{s.title}</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeVideoSection;
