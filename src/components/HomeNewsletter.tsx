import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const HomeNewsletter = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!address) return;
    setLoading(true);
    try {
      // The table requires a name; the home form only asks for an email, so the part before the @ is used.
      const name = address.split("@")[0] || address;
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: address, name, subscribed_at: new Date().toISOString() });
      if (error) throw error;
      try {
        await supabase.functions.invoke("send-newsletter-confirmation", { body: { email: address, name } });
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
      }
      toast({ title: "Subscribed", description: "Check your email for confirmation." });
      setEmail("");
    } catch (err: any) {
      toast({
        title: "Subscription failed",
        description: err?.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white py-11 md:py-[72px]" aria-label="Newsletter">
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-[26px] bg-[linear-gradient(135deg,#0f2a5c,#1458ff)] p-7 md:p-12 text-white">
          <div className="flex-[1_1_380px]">
            <h2 className="m-0 text-[26px] md:text-[32px] leading-[1.15] font-extrabold tracking-[-0.8px]">
              Get rule changes in your inbox
            </h2>
            <p className="mt-2.5 mb-0 text-base leading-[1.55] text-[#d6e2ff]">
              One short email when a visa rule changes. No spam.
            </p>
          </div>
          <form onSubmit={submit} className="flex flex-[1_1_380px] flex-wrap gap-2.5">
            <label htmlFor="home-newsletter-email" className="sr-only">Email address</label>
            <input
              id="home-newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="h-[52px] flex-[1_1_220px] min-w-0 rounded-xl border-0 bg-white px-4 text-base text-[#0f1f3d] placeholder:text-[#8a98b0] shadow-[0_2px_10px_rgba(0,0,0,.15)] outline-none focus:ring-2 focus:ring-[#fbbf24]"
            />
            <button
              type="submit"
              disabled={loading}
              className="h-[52px] rounded-xl bg-[#fbbf24] hover:bg-[#f5b50f] disabled:opacity-70 transition-colors px-6 text-base font-bold text-[#0b1b2e]"
            >
              {loading ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default HomeNewsletter;
