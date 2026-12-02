import { Link } from "@/lib/router-compat";

const POINTS = [
  {
    n: "1",
    title: "Official sources first",
    text: "We compare rules with ministry and embassy pages and link the source where we can.",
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
  <section className="py-10 md:py-14 bg-background" aria-label="How we keep this accurate">
    <div className="container mx-auto px-4">
      <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">How we keep this accurate</h2>
      <div className="mt-6 grid md:grid-cols-3 gap-4">
        {POINTS.map((p) => (
          <div key={p.n} className="rounded-2xl border bg-slate-50 p-6">
            <div className="h-9 w-9 rounded-full bg-blue-600 text-white font-extrabold flex items-center justify-center">
              {p.n}
            </div>
            <h3 className="mt-3 text-lg font-bold">{p.title}</h3>
            <p className="mt-1 text-muted-foreground">{p.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
        <Link to="/editorial-policy" className="text-primary hover:underline">Read our editorial policy</Link>
        <Link to="/contact" className="text-primary hover:underline">Report a mistake</Link>
      </div>
    </div>
  </section>
);

export default HomeAccuracySection;
