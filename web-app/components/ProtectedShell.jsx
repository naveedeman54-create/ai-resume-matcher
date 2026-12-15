"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  History,
  LayoutDashboard,
  LogOut,
  UserCircle,
  Wand2,
} from "lucide-react";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import AmbientMotion from "@/components/AmbientMotion";

const UserContext = createContext(null);

export function useCurrentUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useCurrentUser must be used within ProtectedShell");
  }
  return ctx;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/matcher", label: "Matcher", icon: Wand2 },
  { href: "/history", label: "History", icon: History },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/profile", label: "Profile", icon: UserCircle },
];

export function ProtectedShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        router.replace("/login");
        return;
      }
      const data = await res.json();
      setUser(data.user);
    } catch {
      router.replace("/login");
    } finally {
      setCheckingAuth(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Escape key close + body scroll lock for slide-in mobile glass menu
  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast("You have been logged out.");
      router.replace("/login");
      router.refresh();
    } catch {
      showToast("Logout failed. Please try again.", "error");
    } finally {
      setLoggingOut(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#F5F7F8]">
        <AmbientMotion />
        <div className="relative z-10">
          <Spinner label="Verifying your session..." />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser: fetchUser }}>
      <div className="relative flex min-h-screen flex-col bg-[#F5F7F8] text-[#024944]">
        {/* Fixed Subtle Ambient Royal Glimmer Motion Layer */}
        <AmbientMotion />

        {/* Slide-in Mobile Glass Navigation Sheet (z-index: 60) */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`rg-glass-sheet fixed inset-0 z-[60] flex flex-col justify-between px-6 py-8 text-white transition-all duration-300 ease-out md:hidden ${
            mobileMenuOpen
              ? "pointer-events-auto translate-x-0 opacity-100"
              : "pointer-events-none translate-x-full opacity-0"
          }`}
        >
          <div className="border-b border-white/15 pb-4 pr-14">
            <p className="text-lg font-extrabold tracking-tight text-white">
              <span className="text-[#C7984F]">AI</span> Resume-to-Job Matcher
            </p>
            <p className="mt-1 truncate text-xs text-white/75">
              {user.name} · {user.email}
            </p>
          </div>

          <nav className="my-auto flex flex-col gap-2 py-6">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-bold transition ${
                    active
                      ? "bg-[#812B4A] text-white shadow-sm"
                      : "text-white/90 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-5 w-5 text-[#C7984F]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-[#812B4A]"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Logging out..." : "Log Out"}
          </button>
        </div>

        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[rgba(173,124,75,0.28)] bg-white/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            {/* Prominent Bold Brand Title */}
            <Link
              href="/dashboard"
              className="min-w-0 truncate font-extrabold tracking-tight text-[#024944] transition hover:opacity-90"
              style={{
                fontSize: "clamp(17px, 1.55vw, 23px)",
                letterSpacing: "-0.025em",
              }}
            >
              <span className="text-[#812B4A]">AI</span> Resume-to-Job Matcher
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                      active
                        ? "bg-[#812B4A] text-white shadow-sm"
                        : "text-[#024944] hover:bg-[#F5F7F8] hover:text-[#293C7C]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop User & Logout */}
            <div className="hidden items-center gap-3 md:flex">
              <span className="max-w-[140px] truncate rounded-full border border-[rgba(173,124,75,0.35)] bg-[#F5F7F8] px-3 py-1 text-xs font-bold text-[#024944]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(173,124,75,0.35)] bg-white px-3 py-2 text-xs font-bold text-[#293C7C] transition hover:border-[#293C7C] hover:bg-[#293C7C] hover:text-white disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                {loggingOut ? "Exiting..." : "Logout"}
              </button>
            </div>

            {/* Mobile 3-line Morphing Burger Button (z-index: 70) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`relative z-[70] flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full border transition md:hidden ${
                mobileMenuOpen
                  ? "border-white/30 bg-white/10"
                  : "border-[rgba(173,124,75,0.35)] bg-white"
              }`}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <span
                className={`block h-0.5 w-5 rounded-full transition-all duration-300 ${
                  mobileMenuOpen
                    ? "translate-y-2 rotate-45 bg-white"
                    : "bg-[#024944]"
                }`}
              />
              <span
                className={`block h-0.5 w-5 rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "opacity-0 bg-white" : "bg-[#024944]"
                }`}
              />
              <span
                className={`block h-0.5 w-5 rounded-full transition-all duration-300 ${
                  mobileMenuOpen
                    ? "-translate-y-2 -rotate-45 bg-white"
                    : "bg-[#024944]"
                }`}
              />
            </button>
          </div>
        </header>

        {/* Main Content Area (above ambient layer) */}
        <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </UserContext.Provider>
  );
}
