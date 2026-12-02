import { Button } from "@/components/ui/button";
import { Menu, Globe, ChevronDown } from "lucide-react";
import { Link, useNavigate } from "@/lib/router-compat";
import { useState, useEffect, useRef, useMemo } from "react";
import { useSiteSettings } from "@/hooks/useSharedData";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface MenuItem {
  label: string;
  url: string;
  order: number;
  children?: MenuItem[];
}

const Header = ({ variant = "default" }: { variant?: "default" | "dark" }) => {
  const dark = variant === "dark";
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data: siteSettings } = useSiteSettings();

  const menuItems = useMemo<MenuItem[]>(() => {
    const etiasItem: MenuItem = {
      label: "ETIAS",
      url: "/etias",
      order: 2,
      children: [
        { label: "What is ETIAS", url: "/etias", order: 0 },
        { label: "Apply", url: "/etias/application", order: 1 },
        { label: "Countries", url: "/etias/countries", order: 2 },
        { label: "FAQ", url: "/etias/faq", order: 3 },
      ],
    };
    const stored = siteSettings?.menu_items;
    if (stored && Array.isArray(stored)) {
      const items = (stored as unknown as MenuItem[]).slice();
      if (!items.some((i) => i.url === '/etias')) items.push(etiasItem);
      return items.sort((a, b) => a.order - b.order);
    }
    if (!siteSettings) return [];
    return [
      { label: "Countries", url: "/countries", order: 0 },
      { label: "Visa Checker", url: "/visa-search", order: 1 },
      etiasItem,
      { label: "Guides", url: "/guides", order: 3 },
      { label: "Blog", url: "/blog", order: 4 },
      { label: "Passport Index Rankings", url: "/passport-index", order: 5 }
    ];
  }, [siteSettings]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className={
        dark
          ? "relative z-50 w-full border-b border-white/[0.12] bg-transparent text-white"
          : "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      }
    >
      <div className={dark ? "mx-auto w-full max-w-[1200px] px-4 md:px-6" : "container mx-auto px-4"}>
        <div className={`flex ${dark ? "h-20" : "h-16"} items-center justify-between gap-4`}>
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-2 shrink-0"
            aria-label="Visas.Guide - Home"
          >
            <Globe className={dark ? "h-8 w-8 text-white" : "h-6 w-6 text-primary"} />
            <span className={dark ? "text-2xl sm:text-[30px] font-bold tracking-tight text-white" : "text-xl sm:text-2xl font-bold tracking-tight text-foreground"}>
              visas<span className={dark ? "text-[#60a5fa]" : "text-primary"}>.guide</span>
            </span>
          </Link>

          {/* Navigation - Hidden on mobile */}
          <nav className={`hidden ${dark ? "lg:flex justify-end" : "xl:flex justify-center"} items-center flex-1 min-w-0`} ref={dropdownRef}>
            <div className={`flex items-center ${dark ? "gap-7" : "gap-4 2xl:gap-6"}`}>

              {menuItems.map((item) => {
                if (item.children && item.children.length > 0) {
                  const isOpen = openDropdown === item.url;
                  return (
                    <div
                      key={item.url}
                      className="relative"
                      onMouseEnter={() => setOpenDropdown(item.url)}
                      onMouseLeave={() => setOpenDropdown(null)}
                      onFocus={() => setOpenDropdown(item.url)}
                    >
                      <button
                        className={`${dark ? "text-[15px] hover:text-teal-300" : "text-sm hover:text-primary"} font-medium transition-colors whitespace-nowrap px-1 flex items-center gap-1`}
                        onClick={() => navigate(item.url)}
                        aria-expanded={isOpen}
                      >
                        {item.label}
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="absolute top-full left-0 pt-2 z-50">
                          <div className="w-56 bg-background text-foreground border rounded-lg shadow-lg py-2">
                            {item.children.map((child) => (
                              <Link
                                key={child.url}
                                to={child.url}
                                className="block px-4 py-2 text-sm hover:bg-muted hover:text-primary transition-colors"
                                onClick={() => setOpenDropdown(null)}
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <Link 
                    key={item.url}
                    to={item.url} 
                    className={`${dark ? "text-[15px] hover:text-teal-300" : "text-sm hover:text-primary"} font-medium transition-colors whitespace-nowrap px-1`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Mobile Menu */}
          <div className="flex items-center space-x-2 shrink-0">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open menu"
                  className={dark ? "lg:hidden h-11 w-11 rounded-[10px] border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" : "xl:hidden"}
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col space-y-1 mt-6">
                  {menuItems.map((item) => {
                    if (item.children && item.children.length > 0) {
                      const isOpen = openDropdown === item.url;
                      return (
                        <div key={item.url} className="flex flex-col">
                          <div className="flex items-center justify-between py-2">
                            <Link
                              to={item.url}
                              className="text-lg font-medium hover:text-primary transition-colors flex-1"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {item.label}
                            </Link>
                            <button
                              type="button"
                              className="p-2 -mr-2 hover:text-primary"
                              onClick={() => setOpenDropdown(isOpen ? null : item.url)}
                              aria-expanded={isOpen}
                              aria-label={`Toggle ${item.label} submenu`}
                            >
                              <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                          </div>
                          {isOpen && (
                            <div className="pl-4 flex flex-col space-y-1 border-l-2 border-muted ml-2">
                              {item.children.map((child) => (
                                <Link
                                  key={child.url}
                                  to={child.url}
                                  className="text-base text-muted-foreground hover:text-primary transition-colors py-1"
                                  onClick={() => setMobileMenuOpen(false)}
                                >
                                  {child.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return (
                      <Link 
                        key={item.url}
                        to={item.url} 
                        className="text-lg font-medium hover:text-primary transition-colors py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;