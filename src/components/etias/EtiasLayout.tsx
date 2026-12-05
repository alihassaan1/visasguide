import { ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EtiasNav from "./EtiasNav";
import EtiasScamWarning from "./EtiasScamWarning";
import NewsletterSignup from "@/components/NewsletterSignup";
import GetYourGuideWidget from "@/components/GetYourGuideWidget";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";

interface EtiasLayoutProps {
  children: ReactNode;
  breadcrumbs?: { name: string; url: string }[];
}

const EtiasLayout = ({ children, breadcrumbs }: EtiasLayoutProps) => {
  const trail = (breadcrumbs || []).filter((b) => b.url !== "/etias");
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f8ff]">
      <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
        <Header variant="dark" />
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 pb-8 pt-8 md:px-6">
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link> /{" "}
            <Link to="/etias" className="hover:text-white">ETIAS</Link>
            {trail.map((b) => (
              <span key={b.url}> / <span className="text-white">{b.name}</span></span>
            ))}
          </nav>
          <div className="text-sm font-bold tracking-[2px] text-[#5eead4]">ETIAS</div>
        </div>
      </div>
      {breadcrumbs && <BreadcrumbSchema items={breadcrumbs} />}
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-8 md:px-6">
        <EtiasNav />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <article className="min-w-0 space-y-8 rounded-2xl border border-[#e1e8f3] bg-white p-6 md:p-8">
            <EtiasScamWarning />
            {children}
          </article>
          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-2xl border border-[#e1e8f3] bg-white p-5">
              <h3 className="mb-2 font-bold">Get an alert when ETIAS starts</h3>
              <p className="mb-3 text-sm text-[#4a5a75]">We will email you when the start date is confirmed and whenever the rules change.</p>
              <NewsletterSignup variant="sidebar" />
            </div>
            <div>
              <span className="mb-1 block text-center text-[11px] font-bold tracking-[1px] text-[#8a98b0]">SPONSORED</span>
              <AffiliateBannerContainer position="sidebar-right" />
            </div>
            <GetYourGuideWidget position="sidebar" />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EtiasLayout;
