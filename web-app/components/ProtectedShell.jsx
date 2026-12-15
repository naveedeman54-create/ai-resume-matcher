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
  Menu,
  Sparkles,
  UserCircle,
  Wand2,
  X,
} from "lucide-react";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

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
      <div className="flex min-h-screen items-center justify-center bg-[#F7EEE5]">
        <Spinner label="Verifying your session..." />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser: fetchUser }}>
      <div className="flex min-h-screen flex-col bg-[#F7EEE5] text-[#713B4B]">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[#DDAEAD] bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            {/* Brand */}
            <Link
              href="/dashboard"
              className="flex min-w-0 items-center gap-2.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#713B4B] text-white shadow-sm">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="truncate text-sm font-extrabold tracking-tight text-[#713B4B] sm:text-base lg:text-lg">
                AI Resume-to-Job Matcher
              </span>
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
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-[#A65F70] text-white shadow-sm"
                        : "text-[#713B4B] hover:bg-[#F7EEE5]"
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
              <span className="max-w-[140px] truncate rounded-full border border-[#DDAEAD] bg-[#F7EEE5] px-3 py-1 text-xs font-semibold text-[#713B4B]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDAEAD] bg-white px-3 py-2 text-xs font-bold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5] disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                {loggingOut ? "Exiting..." : "Logout"}
              </button>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-[#DDAEAD] bg-white p-2 text-[#713B4B] transition hover:bg-[#F7EEE5] md:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Collapsible Mobile Menu (works cleanly at 360px+) */}
          {mobileMenuOpen && (
            <div className="border-t border-[#DDAEAD] bg-white px-4 pb-4 pt-3 md:hidden">
              <div className="mb-3 rounded-xl border border-[#DDAEAD] bg-[#F7EEE5] px-3.5 py-2.5">
                <p className="truncate text-sm font-bold text-[#713B4B]">
                  {user.name}
                </p>
                <p className="truncate text-xs text-[#713B4B]/70">
                  {user.email}
                </p>
              </div>

              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "bg-[#A65F70] text-white"
                          : "text-[#713B4B] hover:bg-[#F7EEE5]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDAEAD] bg-white px-4 py-2.5 text-sm font-bold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5]"
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? "Logging out..." : "Log Out"}
              </button>
            </div>
          )}
        </header>

        {/* Main Content Area */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </UserContext.Provider>
  );
}
