import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar as CalendarIcon,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  Inbox,
  LayoutGrid,
  LineChart,
  MoreHorizontal,
  Moon,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  SunMoon,
  Target,
  Timer,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useUIStore } from "@/app/store";
import { IconButton } from "@/design-system/IconButton";
import { QuickCaptureButton } from "@/features/braindump/QuickCaptureButton";
import { QuickCaptureModal } from "@/features/braindump/QuickCaptureModal";
import { FocusMiniBar } from "@/features/focus/FocusMiniBar";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/today", label: "Today", icon: Sun },
  { to: "/week", label: "This Week", icon: Zap },
  { to: "/calendar", label: "Calendar", icon: CalendarIcon },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/areas", label: "Areas", icon: Compass },
  { to: "/study", label: "Study", icon: BookOpen },
  { to: "/braindump", label: "Braindump", icon: Inbox },
  { to: "/progress", label: "Progress & Reviews", icon: LineChart },
  { to: "/focus", label: "Focus Mode", icon: Timer },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

const MOBILE_PRIMARY_ITEMS = NAV_ITEMS.filter((item) =>
  ["/", "/today", "/week", "/calendar", "/braindump"].includes(item.to),
);
const MOBILE_MORE_ITEMS = NAV_ITEMS.filter((item) => !MOBILE_PRIMARY_ITEMS.includes(item));

export function AppShell() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const openQuickCapture = useUIStore((s) => s.openQuickCapture);
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  const moreActive = MOBILE_MORE_ITEMS.some((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));

  return (
    <div className="mobile-app-shell flex h-dvh w-screen overflow-hidden bg-ivory text-charcoal dark:bg-[#0f0c0c] dark:text-ivory">
      <aside
        className={cn(
          "m-2 hidden flex-col rounded-2xl border border-soft-rose/15 bg-sidebar text-pale-lavender shadow-lift transition-all duration-base dark:border-[#b86474]/20 dark:bg-[linear-gradient(180deg,#2A0E14_0%,#200B10_45%,#16090C_100%)] dark:text-[#D8BFC3] md:flex",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <div className="flex items-center gap-3 px-5 py-6">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-soft-rose/30 bg-pale-lavender shadow-soft dark:border-[#b86474]/30 dark:bg-[#F6E8E7]">
            <Sparkles className="text-burgundy dark:text-[#2A0E14]" size={16} />
          </span>
          {!collapsed && <span className="font-display text-3xl font-medium text-ivory dark:text-[#F6E8E7]">Aurora</span>}
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 scrollbar-thin" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-colors duration-fast",
                  isActive
                    ? "border-pale-sage/20 bg-sage text-ivory shadow-soft dark:border-[#A7B07A]/30 dark:bg-[#6F7550] dark:text-[#F6E8E7]"
                    : "border-transparent text-pale-lavender/90 hover:bg-white/10 hover:text-ivory dark:text-[#D8BFC3] dark:hover:border-[#b86474]/20 dark:hover:bg-[#E8C7CC]/10 dark:hover:text-[#F6E8E7]",
                )
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-soft-rose/15 p-3 dark:border-[#b86474]/20">
          <QuickCaptureButton collapsed={collapsed} />
          <IconButton
            label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
            className="mt-1 w-full justify-center text-pale-lavender/75 hover:bg-white/10 hover:text-ivory dark:text-[#E8C7CC] dark:hover:bg-[#E8C7CC]/10 dark:hover:text-[#F6E8E7]"
          >
            {theme === "dark" ? <SunMoon size={18} /> : <Moon size={18} />}
          </IconButton>
          <IconButton
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={toggleSidebar}
            className="mt-1 w-full justify-center text-pale-lavender/75 hover:bg-white/10 hover:text-ivory dark:text-[#E8C7CC] dark:hover:bg-[#E8C7CC]/10 dark:hover:text-[#F6E8E7]"
          >
            {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          </IconButton>
        </div>
      </aside>

      <main className="aurora-main relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin bg-transparent">
        <Outlet />
      </main>

      <button
        type="button"
        onClick={openQuickCapture}
        className="fixed bottom-[calc(4.9rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-soft-rose/25 bg-burgundy text-ivory shadow-lift transition-transform active:scale-95 dark:border-dusty-rose/30 dark:bg-dusty-rose dark:text-burgundy-dark md:hidden"
        aria-label="Quick Capture"
        title="Quick Capture (press C)"
      >
        <Sparkles size={21} />
      </button>

      {moreOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/35 backdrop-blur-[2px] md:hidden" onClick={() => setMoreOpen(false)}>
          <div
            className="absolute inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] rounded-2xl border border-soft-rose/20 bg-sidebar p-3 text-pale-lavender shadow-lift dark:border-[#b86474]/20 dark:bg-[linear-gradient(180deg,#2A0E14_0%,#200B10_100%)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="font-display text-2xl font-medium text-ivory dark:text-[#F6E8E7]">More</span>
              <IconButton
                label="Close menu"
                onClick={() => setMoreOpen(false)}
                className="h-11 w-11 text-pale-lavender hover:bg-white/10 hover:text-ivory"
              >
                <X size={18} />
              </IconButton>
            </div>
            <nav id="mobile-more-menu" className="grid grid-cols-2 gap-2" aria-label="More navigation">
              {MOBILE_MORE_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      "flex min-h-12 items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "border-pale-sage/20 bg-sage text-ivory shadow-soft dark:border-[#A7B07A]/30 dark:bg-[#6F7550] dark:text-[#F6E8E7]"
                        : "border-transparent text-pale-lavender/90 hover:bg-white/10 hover:text-ivory dark:text-[#D8BFC3]",
                    )
                  }
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="min-w-0 truncate">{label}</span>
                </NavLink>
              ))}
              <button
                type="button"
                onClick={toggleTheme}
                className="flex min-h-12 items-center gap-2 rounded-xl border-2 border-transparent px-3 py-2 text-left text-sm font-medium text-pale-lavender/90 hover:bg-white/10 hover:text-ivory dark:text-[#D8BFC3]"
              >
                {theme === "dark" ? <SunMoon size={18} /> : <Moon size={18} />}
                <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-burgundy/10 bg-[rgba(255,250,245,0.94)] px-2 pb-[calc(0.45rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-16px_36px_-30px_rgba(36,27,28,0.65)] backdrop-blur-xl dark:border-ivory/10 dark:bg-[rgba(24,19,19,0.94)] md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-6 gap-1">
          {MOBILE_PRIMARY_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-[3.15rem] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors",
                  isActive
                    ? "bg-burgundy text-ivory shadow-soft dark:bg-dusty-rose dark:text-burgundy-dark"
                    : "text-charcoal/58 hover:bg-cream hover:text-charcoal dark:text-ivory/58 dark:hover:bg-white/10 dark:hover:text-ivory",
                )
              }
            >
              <Icon size={18} />
              <span className="w-full truncate text-center">{label === "This Week" ? "Week" : label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            className={cn(
              "flex min-h-[3.15rem] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors",
              moreActive || moreOpen
                ? "bg-burgundy text-ivory shadow-soft dark:bg-dusty-rose dark:text-burgundy-dark"
                : "text-charcoal/58 hover:bg-cream hover:text-charcoal dark:text-ivory/58 dark:hover:bg-white/10 dark:hover:text-ivory",
            )}
            aria-expanded={moreOpen}
            aria-controls="mobile-more-menu"
          >
            <MoreHorizontal size={18} />
            <span>More</span>
          </button>
        </div>
      </nav>

      <QuickCaptureModal />
      <FocusMiniBar />
    </div>
  );
}
