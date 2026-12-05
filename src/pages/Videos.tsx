import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/lib/router-compat";
import { useSiteSetting } from "@/hooks/useSharedData";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";

const FALLBACK_CHANNEL = "https://www.youtube.com/@Visas_Guide";

const SERIES = [
  { chip: "RULE CHANGE ALERT", title: "What changed and who is affected", bg: "linear-gradient(135deg,#7a2d26,#0b1b2e)" },
  { chip: "PASSPORT POWER", title: "Where does each passport take you?", bg: "linear-gradient(135deg,#1c3f78,#0b1b2e)" },
  { chip: "ENTERING", title: "What you need to know before you go", bg: "linear-gradient(135deg,#0b6b6b,#0b1b2e)" },
  { chip: "MYTH OR FACT", title: "Visa rumours, checked against official sources", bg: "linear-gradient(135deg,#5a3a8a,#0b1b2e)" },
];

const Videos = () => {
  const social = useSiteSetting<{ youtube?: string }>("social_links");
  const channel = social?.youtube?.trim() || FALLBACK_CHANNEL;
  const channelUrl = /^https?:\/\//i.test(channel) ? channel : `https://${channel}`;

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb"><Link to="/" className="hover:text-white">Home</Link> / <span className="text-white">Videos</span></nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">VIDEOS</div>
          <h1 className="m-0 text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">Visa videos from visas.guide</h1>
          <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">Explainers on visa rules, passport rankings and rule changes.</p>
          <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="mt-2 rounded-xl bg-[#fbbf24] px-[22px] py-3.5 text-base font-bold text-[#0b1b2e]">Watch on YouTube</a>
        </div>
      </div>

      <section className="bg-[#f4f8ff] py-12">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px] md:text-[34px]">Series</h2>
          <p className="mt-2 text-[17px] text-[#4a5a75]">The video series on the visas.guide channel.</p>
          <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5">
            {SERIES.map((s) => (
              <a key={s.chip} href={channelUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-[#e1e8f3] bg-white">
                <div className="flex aspect-video items-end p-4" style={{ background: s.bg }}>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-[1px] text-white">{s.chip}</span>
                </div>
                <div className="p-4 text-[16px] font-bold">{s.title}</div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[860px] px-5 md:px-6">
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.8px] md:text-[34px]">Transcripts and sources</h2>
          <p className="mt-3 text-[17px] leading-[1.7] text-[#2c3c58]">
            Videos are published on our YouTube channel. Each video page with a full transcript and a link to the guide it covers is planned, so readers can follow the sources and review dates.
          </p>
        </div>
      </section>

      <section className="bg-white pb-10">
        <div className="mx-auto max-w-[1200px] px-5 md:px-6">
          <div className="mb-1.5 text-right text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</div>
          <AffiliateBannerContainer position="in-content" />
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Videos;
