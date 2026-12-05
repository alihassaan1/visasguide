import type { ReactNode } from "react";
import Header from "@/components/Header";
import { Link } from "@/lib/router-compat";

interface Props {
  eyebrow?: string;
  title?: string;
  lede?: string;
  crumbs?: { label: string; to?: string }[];
  children?: ReactNode;
}

/** Dark navigation band shared by every page. With a title it also renders the page hero. */
const DarkHeaderBand = ({ eyebrow, title, lede, crumbs, children }: Props) => (
  <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
    <Header variant="dark" />
    {title ? (
      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-14 pt-10 md:px-6">
        {crumbs && (
          <nav className="text-sm text-[#9fb2cc]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label}> / {c.to ? <Link to={c.to} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}</span>
            ))}
          </nav>
        )}
        {eyebrow && <div className="text-sm font-bold uppercase tracking-[2px] text-[#5eead4]">{eyebrow}</div>}
        <h1 className="m-0 max-w-[900px] text-[36px] font-extrabold leading-[1.1] tracking-[-1.2px] md:text-[48px]">{title}</h1>
        {lede && <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[#c3d0e4] md:text-[19px]">{lede}</p>}
        {children}
      </div>
    ) : (
      <div className="h-6" />
    )}
  </div>
);

export default DarkHeaderBand;
