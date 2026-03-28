"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BrainCircuit,
  PenTool,
  FileText,
  StickyNote,
  BarChart3,
  CalendarClock,
  Settings,
  LogOut,
  ChevronsLeft,
  X,
  Moon,
  Sun,
  MessageSquare,
  MoreHorizontal,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import MindSparkLogo from "@/components/MindSparkLogo";

const navItems = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "AI Tutor", href: "/dashboard/ai-tutor", icon: BrainCircuit },
  { label: "Writing", href: "/dashboard/writing", icon: PenTool },
  { label: "Documents", href: "/dashboard/documents", icon: FileText },
  { label: "Notes", href: "/dashboard/notes", icon: StickyNote },
  { label: "Communication", href: "/dashboard/communication", icon: MessageSquare },
  { label: "Timetable", href: "/dashboard/timetable", icon: CalendarClock },
  { label: "Progress", href: "/dashboard/progress", icon: BarChart3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

// Bottom nav shows first 4 + "More" on mobile
const mobileNavItems = navItems.slice(0, 4);
const mobileMoreItems = navItems.slice(4);

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [userName, setUserName] = useState("Student");
  const [userGrade, setUserGrade] = useState("");
  const [userLevel, setUserLevel] = useState("Novice");
  const [xp, setXp] = useState(0);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/auth/login';
    } catch(err) {
      console.error("Logout failed", err);
    }
  };

  useEffect(() => {
    fetch('/api/user/me')
      .then(res => res.json())
      .then(data => {
        if (data.name) setUserName(data.name);
        if (data.grade) setUserGrade(data.grade);
        if (data.level) setUserLevel(data.level);
        if (data.xp !== undefined) setXp(data.xp);
        if (data.profilePicture) setProfilePicture(data.profilePicture);
      })
      .catch(() => {});
  }, []);

  // Close mobile more menu on route change
  useEffect(() => {
    setMobileMoreOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname?.startsWith(href);
  };

  // Check if any of the "more" items are active
  const moreIsActive = mobileMoreItems.some(item => isActive(item.href));

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-surface border-r border-border">
      {/* Logo Area */}
      <div className="px-5 h-20 flex items-center justify-between border-b border-border/50">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="transition-transform group-hover:scale-105">
            <MindSparkLogo size={40} rounded="xl" glow />
          </div>
          {!collapsed && (
            <span className="text-text-primary font-bold text-xl tracking-tight">
              MindSpark
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-8 h-8 rounded-full bg-surface hover:bg-surface-hover flex items-center justify-center text-text-secondary border border-border shadow-sm transition-colors hover:text-primary"
        >
          <ChevronsLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Student Profile Card */}
      {!collapsed && (
        <div className="mx-4 mt-6 p-4 rounded-2xl bg-gradient-to-b from-surface to-background border border-border/60 shadow-sm relative overflow-hidden">
          <div className="absolute -top-4 -right-4 w-16 h-16 bg-primary/10 rounded-full blur-xl" />
          <div className="flex items-center gap-3 relative z-10">
            {profilePicture ? (
              <img src={profilePicture} alt={userName} className="w-11 h-11 rounded-full object-cover shadow-md border-2 border-surface" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-accent-orange to-accent-pink flex items-center justify-center text-white font-bold text-lg shadow-md border-2 border-surface uppercase">
                {userName.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-text-primary truncate">{userName}</p>
              <p className="text-xs text-text-secondary font-medium mt-0.5 truncate">{userGrade || "In Training"}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 relative z-10">
            <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent-pink rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (xp % 100) || 20)}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-text-secondary tracking-tighter shrink-0">{userLevel}</span>
          </div>
        </div>
      )}

      {/* Nav Items */}
      <nav className={`flex-1 ${collapsed ? 'mt-6' : 'mt-4'} px-3 space-y-1 overflow-y-auto pb-4 custom-scrollbar`}>
        <p className={`text-[10px] font-bold text-text-muted uppercase tracking-widest pl-3 mb-2 ${collapsed ? 'text-center pl-0' : ''}`}>
          {collapsed ? 'Menu' : 'Main Menu'}
        </p>

        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors group relative ${
                active
                  ? "text-primary bg-primary/10 shadow-[inset_2px_0_0_var(--color-primary)]"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-hover"
              }`}
            >
              {active && collapsed && (
                <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary" />
              )}

              <item.icon className={`w-[20px] h-[20px] flex-shrink-0 transition-colors ${active ? "text-primary" : "text-text-muted group-hover:text-primary"}`} />

              {!collapsed && <span>{item.label}</span>}

              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-foreground text-background text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="px-4 py-6 border-t border-border/50 bg-surface/30">
        <div className="space-y-1">
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:text-primary hover:bg-surface-hover transition-colors group relative ${collapsed ? 'justify-center' : ''}`}
          >
            {theme === "dark" ? (
              <Sun className="w-[18px] h-[18px] flex-shrink-0 text-accent-orange" />
            ) : (
              <Moon className="w-[18px] h-[18px] flex-shrink-0 text-primary" />
            )}
            {!collapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-foreground text-background text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </div>
            )}
          </button>

          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-accent-red/80 hover:text-accent-red hover:bg-accent-red/10 transition-colors group relative ${collapsed ? 'justify-center' : ''}`}
          >
            <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
            {!collapsed && <span>Log Out</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-foreground text-background text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                Log Out
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ─── MOBILE: Bottom Navigation Bar ─── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border">
        <nav className="flex items-center justify-around px-2 h-14 pb-[env(safe-area-inset-bottom)]">
          {mobileNavItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl min-w-[60px] transition-colors ${
                  active
                    ? "text-primary"
                    : "text-text-muted"
                }`}
              >
                <item.icon className={`w-5 h-5 ${active ? "text-primary" : ""}`} />
                <span className="text-[10px] font-bold leading-none">{item.label}</span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setMobileMoreOpen(!mobileMoreOpen)}
            className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl min-w-[60px] transition-colors ${
              moreIsActive || mobileMoreOpen ? "text-primary" : "text-text-muted"
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] font-bold leading-none">More</span>
          </button>
        </nav>
      </div>

      {/* ─── MOBILE: "More" Slide-up Panel ─── */}
      {mobileMoreOpen && (
        <>
          {/* Overlay */}
          <div
            className="lg:hidden fixed inset-0 bg-black/60 z-[60]"
            onClick={() => setMobileMoreOpen(false)}
          />

          {/* Panel */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[70] bg-surface rounded-t-3xl border-t border-border shadow-2xl max-h-[80vh] overflow-y-auto">
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 rounded-full bg-border" />
            </div>

            {/* User Card */}
            <div className="px-5 py-3 flex items-center gap-3 border-b border-border/50">
              {profilePicture ? (
                <img src={profilePicture} alt={userName} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-accent-orange to-accent-pink flex items-center justify-center text-white font-bold text-base uppercase">
                  {userName.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-text-primary truncate">{userName}</p>
                <p className="text-xs text-text-muted">{userGrade || "Student"} &middot; {userLevel}</p>
              </div>
              <button
                onClick={() => setMobileMoreOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center text-text-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nav Grid */}
            <div className="grid grid-cols-4 gap-1 p-4">
              {mobileMoreItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-2xl transition-colors ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-text-secondary hover:bg-surface-hover"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold leading-tight text-center">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Quick Actions */}
            <div className="px-4 pb-4 space-y-1 border-t border-border/50 pt-3">
              <button
                onClick={() => { toggleTheme(); setMobileMoreOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-text-secondary hover:bg-surface-hover transition-colors"
              >
                {theme === "dark" ? (
                  <Sun className="w-5 h-5 text-accent-orange" />
                ) : (
                  <Moon className="w-5 h-5 text-primary" />
                )}
                <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-accent-red/80 hover:text-accent-red hover:bg-accent-red/10 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Log Out</span>
              </button>
            </div>

            {/* Safe area spacer for bottom nav */}
            <div className="h-16" />
          </div>
        </>
      )}

      {/* ─── DESKTOP: Traditional Sidebar ─── */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 bottom-0 z-40 transition-all duration-300 ease-in-out ${
          collapsed ? "w-[88px]" : "w-72"
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Spacer to push main content on desktop */}
      <div className={`hidden lg:block flex-shrink-0 transition-all duration-300 ease-in-out ${collapsed ? "w-[88px]" : "w-72"}`} />
    </>
  );
}
