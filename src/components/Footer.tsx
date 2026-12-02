import { useCountries, useSiteSettings } from "@/hooks/useSharedData";
import { Globe } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { CURRENT_YEAR } from "@/lib/constants";
import { AffiliateBannerContainer } from "@/components/AffiliateBannerContainer";
import SeoLinksSection from "@/components/SeoLinksSection";
import type { ReactNode } from 'react';

const Footer = ({ beforeFooter }: { beforeFooter?: ReactNode } = {}) => {
  const { data: settings } = useSiteSettings();
  const { data: countries = [] } = useCountries();
  const footerLinks: any = settings?.footer_links || { popular_destinations: [], visa_types: [], resources: [] };
  const socialLinks: any = settings?.social_links || {};

  const withProtocol = (url?: string) => {
    if (!url) return undefined;
    const trimmed = url.trim();
    if (!trimmed) return undefined;
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed.replace(/^\/+/, '')}`;
  };


  return (
    <>
      <SeoLinksSection />
      {beforeFooter}
      <footer className="bg-[#0b1b2e] text-[#c3d0e4]">
      {/* Footer Banner */}
      <AffiliateBannerContainer position="footer" className="container mx-auto px-4 pt-6" />
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6">
        {/* Main Footer Content */}
        <div className="pt-14 pb-2">
          <div className="grid md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-10 lg:gap-12">
            {/* Brand */}
            <div className="space-y-4 max-w-[340px]">
              <div className="flex items-center gap-2.5 text-[26px] font-bold text-white">
                <Globe className="h-[30px] w-[30px]" aria-hidden="true" />
                <span>visas<span className="text-[#60a5fa]">.guide</span></span>
              </div>
              <p className="text-[15px] leading-[1.6]">
                Visa rules for {countries.length || 197} countries, with official sources linked where we have them.
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-white">
                {socialLinks?.youtube && <a href={withProtocol(socialLinks.youtube)} target="_blank" rel="noopener noreferrer" className="hover:underline">YouTube</a>}
                {socialLinks?.facebook && <a href={withProtocol(socialLinks.facebook)} target="_blank" rel="noopener noreferrer" className="hover:underline">Facebook</a>}
                {socialLinks?.instagram && <a href={withProtocol(socialLinks.instagram)} target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>}
                {socialLinks?.linkedin && <a href={withProtocol(socialLinks.linkedin)} target="_blank" rel="noopener noreferrer" className="hover:underline">LinkedIn</a>}
                {socialLinks?.twitter && <a href={withProtocol(socialLinks.twitter)} target="_blank" rel="noopener noreferrer" className="hover:underline">X</a>}
                <a href="https://visas.guide/feed" target="_blank" rel="noopener noreferrer" className="hover:underline">RSS</a>
              </div>
            </div>

            {/* Popular Destinations */}
            <div className="space-y-4">
              <h4 className="font-bold text-white">Destinations</h4>
              <ul className="space-y-1.5 text-[15px]">
                {footerLinks?.popular_destinations?.length > 0 ? (
                  footerLinks.popular_destinations.map((link: any, index: number) => (
                    <li key={index}>
                      <Link to={link.url} className="hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ))
                ) : (
                  <>
                    <li><Link to="/countries/united-states" className="hover:text-white transition-colors">United States</Link></li>
                    <li><Link to="/countries/united-kingdom" className="hover:text-white transition-colors">United Kingdom</Link></li>
                    <li><Link to="/schengen-visa-guide" className="hover:text-white transition-colors">Schengen Countries</Link></li>
                    <li><Link to="/countries/germany" className="hover:text-white transition-colors">Germany</Link></li>
                    <li><Link to="/countries/united-arab-emirates" className="hover:text-white transition-colors">UAE</Link></li>
                    <li><Link to="/countries/canada" className="hover:text-white transition-colors">Canada</Link></li>
                  </>
                )}
              </ul>
            </div>

            {/* Visa Types */}
            <div className="space-y-4">
              <h4 className="font-bold text-white">Visa types</h4>
              <ul className="space-y-1.5 text-[15px]">
                {footerLinks?.visa_types?.length > 0 ? (
                  footerLinks.visa_types.map((link: any, index: number) => (
                    <li key={index}>
                      <Link to={link.url} className="hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ))
                ) : (
                  <>
                    <li><Link to="/visa-types/tourist" className="hover:text-white transition-colors">Tourist Visa</Link></li>
                    <li><Link to="/visa-types/business" className="hover:text-white transition-colors">Business Visa</Link></li>
                    <li><Link to="/visa-types/student" className="hover:text-white transition-colors">Student Visa</Link></li>
                  </>
                )}
              </ul>
            </div>

            {/* Resources */}
            <div className="space-y-4">
              <h4 className="font-bold text-white">Resources</h4>
              <ul className="space-y-1.5 text-[15px]">
                {footerLinks?.resources?.length > 0 ? (
                  footerLinks.resources.map((link: any, index: number) => (
                    <li key={index}>
                      <Link to={link.url} className="hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ))
                ) : (
                  <>
                    <li><Link to="/requirements" className="hover:text-white transition-colors">Visa Requirements</Link></li>
                    <li><Link to="/blog" className="hover:text-white transition-colors">Travel Blog</Link></li>
                    <li><Link to="/passport-index" className="hover:text-white transition-colors">Passport Rankings</Link></li>
                    <li><a href="https://visas.guide/feed" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors inline-flex items-center gap-1">
                      RSS Feed
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 5c7.18 0 13 5.82 13 13M6 11a7 7 0 017 7m-6 0a1 1 0 11-2 0 1 1 0 012 0z" />
                      </svg>
                    </a></li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-9 border-t border-white/[0.14] pt-5 pb-7">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-[13px]">
              {CURRENT_YEAR} visas.guide. All rights reserved.
            </div>
            <div className="flex flex-wrap justify-center gap-x-[18px] gap-y-2 text-[13px]">
              <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
              <Link to="/editorial-policy" className="hover:text-white transition-colors">Editorial Policy</Link>
              <Link to="/affiliate-disclosure" className="hover:text-white transition-colors">Affiliate Disclosure</Link>
              <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
            </div>
          </div>
        </div>
      </div>
      </footer>
    </>
  );
};

export default Footer;