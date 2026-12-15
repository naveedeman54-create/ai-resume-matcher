"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Github,
  Linkedin,
  Mail,
  Sparkles,
} from "lucide-react";
import HeroMotionCanvas from "@/components/HeroMotionCanvas";

const SHEET_LINKS = [
  { href: "/register", label: "Get Started", tag: "01" },
  { href: "/login", label: "Log In", tag: "02" },
  { href: "/matcher", label: "Resume Matcher", tag: "03" },
  { href: "/dashboard", label: "Analytics Dashboard", tag: "04" },
  { href: "/applications", label: "Application Tracker", tag: "05" },
  { href: "/history", label: "Analysis History", tag: "06" },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [burgerLight, setBurgerLight] = useState(false);
  const burgerRef = useRef(null);
  const mediaRef = useRef(null);

  const syncBurgerContrast = useCallback(() => {
    if (menuOpen) {
      setBurgerLight(true);
      return;
    }
    if (typeof window === "undefined") return;
    if (window.innerWidth <= 768) {
      setBurgerLight(true);
      return;
    }
    const burgerEl = burgerRef.current;
    const mediaEl = mediaRef.current;
    if (burgerEl && mediaEl) {
      const bRect = burgerEl.getBoundingClientRect();
      const mRect = mediaEl.getBoundingClientRect();
      const overlapsMedia =
        bRect.right > mRect.left &&
        bRect.left < mRect.right &&
        bRect.bottom > mRect.top &&
        bRect.top < mRect.bottom;
      setBurgerLight(overlapsMedia);
    } else {
      setBurgerLight(false);
    }
  }, [menuOpen]);

  useEffect(() => {
    syncBurgerContrast();
    window.addEventListener("resize", syncBurgerContrast);
    window.addEventListener("scroll", syncBurgerContrast, { passive: true });
    return () => {
      window.removeEventListener("resize", syncBurgerContrast);
      window.removeEventListener("scroll", syncBurgerContrast);
    };
  }, [syncBurgerContrast]);

  // Escape key close + body scroll lock
  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="hero relative min-h-[100svh] w-full overflow-hidden bg-[#F5F7F8] text-[#024944] lg:h-[100svh]">
      {/* Mobile Full-Bleed Kinetic Background (<= 768px) */}
      <div className="pointer-events-none fixed inset-0 z-0 md:hidden">
        <HeroMotionCanvas />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(2, 73, 68, 0.72) 0%, rgba(2, 73, 68, 0.84) 55%, rgba(41, 60, 124, 0.92) 100%)",
          }}
        />
      </div>

      {/* Slide-in Glass Navigation Sheet (z-index: 60) */}
      <div
        aria-hidden={!menuOpen}
        className={`rg-glass-sheet fixed inset-0 z-[60] flex flex-col justify-between px-6 py-10 text-white transition-all duration-500 ease-out sm:px-12 lg:px-20 ${
          menuOpen
            ? "pointer-events-auto translate-x-0 opacity-100"
            : "pointer-events-none translate-x-full opacity-0"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-5">
          <span
            className="font-extrabold tracking-tight text-white"
            style={{
              fontSize: "clamp(20px, 2vw, 30px)",
              letterSpacing: "-0.025em",
            }}
          >
            <span className="text-[#C7984F]">AI</span> Resume-to-Job Matcher
          </span>
          <span className="hidden text-xs font-semibold uppercase tracking-widest text-[#C7984F] sm:inline">
            Press ESC to close
          </span>
        </div>

        <nav className="my-auto flex flex-col gap-3 py-8">
          {SHEET_LINKS.map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              style={{
                transitionDelay: menuOpen ? `${idx * 55}ms` : "0ms",
              }}
              className={`group flex items-baseline gap-4 py-1.5 transition-all duration-500 ${
                menuOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              <span className="text-xs font-bold tracking-widest text-[#C7984F]">
                {item.tag}
              </span>
              <span className="text-2xl font-bold tracking-tight text-white transition group-hover:translate-x-2 group-hover:text-[#C7984F] sm:text-4xl">
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-white/75">
          <span>LightGBM + all-MiniLM-L6-v2 + Gemini Rewrites</span>
          <span className="font-semibold text-[#C7984F]">
            Royal Glimmer Edition
          </span>
        </div>
      </div>

      {/* Main Two-Column Editorial Grid */}
      <div className="relative z-10 grid min-h-[100svh] w-full md:grid-cols-[1.06fr_0.94fr] lg:h-[100svh]">
        {/* LEFT COLUMN */}
        <div className="flex flex-col justify-between px-5 py-6 sm:px-8 md:bg-[#F5F7F8] md:px-10 md:py-8 lg:px-14 lg:py-9">
          {/* Top Navigation Row */}
          <header className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="leading-none transition hover:opacity-90"
              style={{
                fontSize: "clamp(22px, 2.3vw, 36px)",
                fontWeight: 800,
                letterSpacing: "-0.025em",
              }}
            >
              <span className="text-[#C7984F] md:text-[#812B4A]">AI</span>{" "}
              <span className="text-white md:text-[#024944]">
                Resume-to-Job Matcher
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-5 xl:flex">
                <Link
                  href="/matcher"
                  className="text-sm font-semibold text-[#293C7C] transition hover:text-[#812B4A]"
                >
                  Matcher
                </Link>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-[#293C7C] transition hover:text-[#812B4A]"
                >
                  Log In
                </Link>
              </div>

              {/* 3-line Morphing Burger Button (z-index: 70) */}
              <button
                ref={burgerRef}
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className={`relative z-[70] flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full border transition ${
                  burgerLight
                    ? "border-white/30 bg-white/10 hover:bg-white/20"
                    : "border-[rgba(173,124,75,0.35)] bg-white hover:border-[#C7984F]"
                }`}
              >
                <span
                  className={`block h-0.5 w-5 rounded-full transition-all duration-300 ${
                    burgerLight ? "bg-white" : "bg-[#024944]"
                  } ${menuOpen ? "translate-y-2 rotate-45" : ""}`}
                />
                <span
                  className={`block h-0.5 w-5 rounded-full transition-all duration-300 ${
                    burgerLight ? "bg-white" : "bg-[#024944]"
                  } ${menuOpen ? "opacity-0" : "opacity-100"}`}
                />
                <span
                  className={`block h-0.5 w-5 rounded-full transition-all duration-300 ${
                    burgerLight ? "bg-white" : "bg-[#024944]"
                  } ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`}
                />
              </button>
            </div>
          </header>

          {/* Editorial Center Headline & Pitch */}
          <div className="my-auto py-8 md:py-6">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#C7984F] backdrop-blur-sm md:border-[rgba(173,124,75,0.32)] md:bg-white md:text-[#024944]">
              <Sparkles className="h-3.5 w-3.5 text-[#C7984F]" />
              Hybrid ML Scoring &amp; Career Intelligence
            </div>

            <h1
              className="leading-[1.08] tracking-tight text-white md:text-[#024944]"
              style={{
                fontSize: "clamp(2.35rem, 4.2vw, 4.4rem)",
                fontWeight: 700,
              }}
            >
              Turn every resume into a{" "}
              <span className="hl">standout</span> job match.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base md:text-[#293C7C]/85">
              Built for students, engineers, and job seekers. Paste your resume
              and any job description to get an instant 0–100 LightGBM + MiniLM
              fit score, exact skill gaps, Gemini bullet rewrites, and a unified
              application tracker.
            </p>

            {/* Primary CTA + Secondary Link */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="group inline-flex items-center gap-3 rounded-full bg-[#C7984F] py-2 pl-6 pr-2 text-sm font-extrabold text-[#024944] shadow-lg transition hover:bg-[#AD7C4B] hover:text-white md:bg-[#024944] md:text-white md:hover:bg-[#293C7C]"
              >
                <span>Get Started</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#024944] text-white transition-transform duration-300 group-hover:translate-x-0.5 md:bg-[#C7984F] md:text-[#024944]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 md:border-[rgba(173,124,75,0.4)] md:bg-white md:text-[#293C7C] md:hover:border-[#293C7C] md:hover:bg-[#293C7C] md:hover:text-white"
              >
                Log In
              </Link>
            </div>
          </div>

          {/* Compact Pipeline Footer Strip */}
          <footer className="grid grid-cols-3 gap-2 border-t border-white/15 pt-4 text-xs md:border-[rgba(173,124,75,0.28)]">
            <div>
              <p className="font-extrabold text-[#C7984F] md:text-[#812B4A]">
                01. MiniLM
              </p>
              <p className="mt-0.5 text-[11px] text-white/75 md:text-[#024944]/75">
                Semantic vectors
              </p>
            </div>
            <div>
              <p className="font-extrabold text-[#C7984F] md:text-[#024944]">
                02. LightGBM
              </p>
              <p className="mt-0.5 text-[11px] text-white/75 md:text-[#024944]/75">
                0–100 Fit Score
              </p>
            </div>
            <div>
              <p className="font-extrabold text-[#C7984F] md:text-[#293C7C]">
                03. Gemini
              </p>
              <p className="mt-0.5 text-[11px] text-white/75 md:text-[#024944]/75">
                Bullet rewrites
              </p>
            </div>
          </footer>
        </div>

        {/* RIGHT COLUMN: Kinetic Hero Media Card (.hero__media) */}
        <div className="hidden p-4 md:block lg:p-5">
          <div
            ref={mediaRef}
            className="hero__media relative h-full w-full overflow-hidden rounded-[2rem] border border-[rgba(173,124,75,0.35)] bg-[#024944] shadow-2xl"
          >
            {/* 60fps Looping Kinetic Wave & Particle Canvas + Optional Video */}
            <HeroMotionCanvas />

            {/* Top-left subtle model chip */}
            <div className="absolute left-6 top-6 z-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#024944]/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <Cpu className="h-3.5 w-3.5 text-[#C7984F]" />
              lgbm-minilm-v1.0 live
            </div>

            {/* Signature White Ring Callout Marker 1: left 56%, top 26% */}
            <div
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ left: "56%", top: "26%" }}
            >
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center">
                  <span className="rg-pulse-ring absolute inset-0 rounded-full border-2 border-white/75" />
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-[#C7984F] shadow" />
                </div>
                <div className="whitespace-nowrap rounded-full border border-white/25 bg-[#024944]/70 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md">
                  LightGBM + MiniLM
                </div>
              </div>
            </div>

            {/* Signature White Ring Callout Marker 2: left 59%, top 59% */}
            <div
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ left: "59%", top: "59%" }}
            >
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center">
                  <span className="rg-pulse-ring absolute inset-0 rounded-full border-2 border-white/75" />
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-[#812B4A] shadow" />
                </div>
                <div className="whitespace-nowrap rounded-full border border-white/25 bg-[#293C7C]/75 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md">
                  Gemini Rewrites
                </div>
              </div>
            </div>

            {/* Bottom-right Notched White Social Pill */}
            <div className="absolute bottom-0 right-0 z-10 rounded-tl-3xl bg-[#F5F7F8] pl-4 pt-3.5">
              <div className="flex items-center gap-2 rounded-full border border-[rgba(173,124,75,0.28)] bg-white px-3 py-2 shadow-sm">
                <Link
                  href="/matcher"
                  aria-label="Open Resume Matcher"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#024944] text-white transition hover:bg-[#812B4A]"
                >
                  <Sparkles className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  aria-label="Open Analytics Dashboard"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F7F8] text-[#024944] transition hover:bg-[#C7984F] hover:text-white"
                >
                  <Github className="h-4 w-4" />
                </Link>
                <Link
                  href="/applications"
                  aria-label="Open Application Tracker"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F7F8] text-[#293C7C] transition hover:bg-[#293C7C] hover:text-white"
                >
                  <Linkedin className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  aria-label="Sign up"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F7F8] text-[#812B4A] transition hover:bg-[#812B4A] hover:text-white"
                >
                  <Mail className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
