import { Link } from "@/lib/router-compat";

const POINTS = [
  {
    n: "1",
    title: "Official sources first",
    text: "We check ministry and embassy pages and link the source where we can.",
  },
  {
    n: "2",
    title: "Dates you can see",
    text: "Guides and routes show when they were last updated, so you know how fresh they are.",
  },
  {
    n: "3",
    title: "Corrections welcome",
    text: "Found something out of date? Tell us and we will check it against the official source.",
  },
];

const HomeAccuracySection = () => (
  <section className="bg-white py-11 md:py-[72px]" aria-label="How we keep this accurate">
    <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
      <h2 className="m-0 text-center text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-[-0.8px]">
        How we keep this accurate
      </h2>
      <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {POINTS.map((p) => (
          <div key={p.n} className="rounded-[18px] bg-[#f4f8ff] p-7">
            <div className="text-[30px] font-extrabold text-[#1458ff]">{p.n}</div>
            <h3 className="my-2 text-xl font-bold">{p.title}</h3>
            <p className="m-0 text-[15px] leading-[1.6] text-[#4a5a75]">{p.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-6 text-[15px] font-bold text-[#1458ff]">
        <Link to="/editorial-policy" className="hover:underline">Read our editorial policy</Link>
        <Link to="/contact" className="hover:underline">Report a mistake</Link>
      </div>
    </div>
  </section>
);

export default HomeAccuracySection;
