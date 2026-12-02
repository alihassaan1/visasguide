import { useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  Users,
  UserCog,
  Database,
  Download,
  Settings,
  Menu as MenuIcon,
  Mail,
  DollarSign,
  Globe,
  SearchCheck,
  BarChart3,
  ListTree,
  X,
} from "lucide-react";

interface MenuItem {
  title: string;
  icon: any;
  href: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

// Only pages that are used day to day. Everything else was removed in the admin cleanup.
const MENU: MenuSection[] = [
  {
    title: "Overview",
    items: [{ title: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard" }],
  },
  {
    title: "Content",
    items: [
      { title: "All pages", icon: FileText, href: "/admin/content" },
      { title: "New page", icon: PenSquare, href: "/admin/manual-editor" },
      { title: "Authors", icon: Users, href: "/admin/authors" },
    ],
  },
  {
    title: "Visa data",
    items: [
      { title: "Visa requirements", icon: Database, href: "/admin/visa-requirements" },
      { title: "Data import", icon: Download, href: "/admin/data-import" },
    ],
  },
  {
    title: "Search and traffic",
    items: [
      { title: "SEO health", icon: SearchCheck, href: "/admin/seo" },
      { title: "Analytics", icon: BarChart3, href: "/admin/analytics" },
    ],
  },
  {
    title: "Marketing",
    items: [
      { title: "Newsletter", icon: Mail, href: "/admin/newsletter" },
      { title: "Ads and affiliates", icon: DollarSign, href: "/admin/monetization" },
    ],
  },
  {
    title: "Site",
    items: [
      { title: "Site settings", icon: Settings, href: "/admin/settings" },
      { title: "Navigation menu", icon: ListTree, href: "/admin/menu" },
      { title: "Users", icon: UserCog, href: "/admin/users" },
    ],
  },
];

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ onClose }: AdminSidebarProps) {
  const location = useLocation();
  const isActive = (href: string) => location.pathname === href || location.pathname.startsWith(href + "/");

  const content = (
    <div className="flex h-full flex-col bg-[#0b1b2e] text-[#c3d0e4]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
          <Globe className="h-6 w-6 text-white" aria-hidden="true" />
          <div className="leading-tight">
            <p className="text-[17px] font-bold text-white">
              visas<span className="text-[#60a5fa]">.guide</span>
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9fb2cc]">Admin</p>
          </div>
        </Link>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-white hover:bg-white/10 hover:text-white md:hidden">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <nav className="px-3 py-5" aria-label="Admin">
          {MENU.map((section) => (
            <div key={section.title} className="mb-5">
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6f86a6]">
                {section.title}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-[#1458ff] text-white" : "hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>
    </div>
  );

  if (onClose) return content;

  return <aside className="hidden h-screen w-64 shrink-0 md:sticky md:top-0 md:block">{content}</aside>;
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <MenuIcon className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 border-0 p-0">
        <AdminSidebar onClose={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
