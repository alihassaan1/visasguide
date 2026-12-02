import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  Settings,
  LogOut,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { MobileSidebar } from "./AdminSidebar";

// Map segment slugs to human-readable labels
const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  analytics: "Analytics",
  seo: "SEO health",
  content: "All pages",
  "manual-editor": "New page",
  authors: "Authors",
  newsletter: "Newsletter",
  monetization: "Ads and affiliates",
  users: "Users",
  "data-import": "Data import",
  "visa-requirements": "Visa requirements",
  settings: "Site settings",
  menu: "Navigation menu",
};

const labelize = (slug: string) =>
  SEGMENT_LABELS[slug] ||
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export function AdminHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setUserEmail(session.user.email || "");
      const { data: role } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .single();
      if (role) setUserRole(role.role);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/auth");
  };

  const getInitials = (email: string) => email.substring(0, 2).toUpperCase() || "AD";

  const crumbs = useMemo(() => {
    const segments = location.pathname.split("/").filter(Boolean);
    return segments.map((seg, i) => ({
      label: labelize(seg),
      href: "/" + segments.slice(0, i + 1).join("/"),
      isLast: i === segments.length - 1,
    }));
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-30 border-b bg-white">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <MobileSidebar />

        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 text-sm sm:flex">
          {crumbs.map((c, i) => (
            <div key={c.href} className="flex min-w-0 items-center gap-1">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />}
              {c.isLast ? (
                <span className="truncate font-medium text-foreground">{c.label}</span>
              ) : (
                <Link
                  to={c.href}
                  className="truncate text-muted-foreground transition-colors hover:text-foreground"
                >
                  {c.label}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Mobile title */}
        <h1 className="min-w-0 flex-1 truncate text-base font-semibold sm:hidden">
          {crumbs[crumbs.length - 1]?.label || "Admin"}
        </h1>

        <div className="hidden flex-1 lg:block" />

        <Button
          variant="ghost"
          size="sm"
          asChild
          className="hidden h-8 gap-1.5 text-[13px] text-muted-foreground hover:text-foreground md:inline-flex"
        >
          <a href="/" target="_blank" rel="noopener noreferrer">
            View site
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-1.5">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                  {getInitials(userEmail)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left leading-tight xl:block">
                <p className="max-w-[140px] truncate text-[12px] font-medium">{userEmail}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {userRole || "member"}
                </p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-50 w-56 border bg-card">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium">{userEmail || "Admin"}</p>
                <p className="text-xs capitalize text-muted-foreground">{userRole}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/admin/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/admin/users")}>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
