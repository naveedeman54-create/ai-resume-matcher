import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Cpu,
  FileSearch,
  Sparkles,
  Target,
} from "lucide-react";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "MiniLM Semantic Embeddings",
    subtitle: "all-MiniLM-L6-v2 + TF-IDF",
    description:
      "Encodes your resume and target job description into dense semantic vectors while computing lexical TF-IDF similarity and technical skill overlap.",
    icon: FileSearch,
  },
  {
    step: "02",
    title: "LightGBM Fit Classifier",
    subtitle: "0–100 Score & Skill Gap Engine",
    description:
      "Predicts Good Fit, Potential Fit, or No Fit with calibrated confidence, semantic similarity %, matched skills, and exact missing skills.",
    icon: Cpu,
  },
  {
    step: "03",
    title: "Gemini Bullet Rewrites",
    subtitle: "Tailored ATS-Ready Suggestions",
    description:
      "Generates 3 targeted, impact-driven resume bullet-point rewrites that naturally bridge your missing skills without fabricating experience.",
    icon: Sparkles,
  },
];

const HIGHLIGHTS = [
  {
    icon: Target,
    title: "Instant Fit Scoring",
    text: "See your 0–100 match score, model confidence, and skill gaps in seconds.",
  },
  {
    icon: Briefcase,
    title: "Application Tracker",
    text: "Save strong matches directly to your pipeline from Saved through Offer.",
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    text: "Track score trends, fit distributions, and your most frequent missing skills.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7EEE5] text-[#713B4B]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#DDAEAD] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#713B4B] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#713B4B] sm:text-lg">
              AI Resume-to-Job Matcher
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-[#DDAEAD] bg-white px-3 py-2 text-xs font-semibold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5] sm:px-4 sm:text-sm"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-[#713B4B] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#A65F70] sm:px-4 sm:text-sm"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDAEAD] bg-white px-4 py-1.5 text-xs font-semibold text-[#713B4B] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#A65F70]" />
              LightGBM + MiniLM + Gemini Career Intelligence
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#713B4B] md:text-6xl">
              AI Resume-to-Job Matcher
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#713B4B]/80 sm:text-lg">
              Built for students, engineers, and job seekers who want to stop
              guessing why applications stall. Paste your resume and any job
              description to get an ML-backed fit score, exact skill gaps,
              AI-tailored bullet rewrites, and a unified application tracker.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#713B4B] px-7 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#A65F70] sm:w-auto sm:text-base"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDAEAD] bg-white px-7 py-3.5 text-sm font-bold text-[#713B4B] shadow-sm transition hover:border-[#A65F70] hover:bg-[#F7EEE5] sm:w-auto sm:text-base"
              >
                Log In to Dashboard
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#713B4B]/75 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#A65F70]" />
                Real LightGBM + MiniLM inference
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#A65F70]" />
                69+ technical skills extracted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#A65F70]" />
                Private per-user history & tracker
              </span>
            </div>
          </div>
        </section>

        {/* 3-Step AI Pipeline Overview */}
        <section className="border-y border-[#DDAEAD] bg-white/70 py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#A65F70]">
                How The AI Pipeline Works
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#713B4B] sm:text-3xl">
                Three-Stage Hybrid ML &amp; LLM Engine
              </h2>
              <p className="mt-2 text-sm text-[#713B4B]/75 sm:text-base">
                Combines fast, deterministic machine learning classification
                with generative bullet-point coaching.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PIPELINE_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="relative flex flex-col rounded-2xl border border-[#DDAEAD] bg-white p-6 shadow-sm transition hover:border-[#A65F70] hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7EEE5] text-[#713B4B]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-[#DDAEAD] bg-[#F7EEE5] px-3 py-1 text-xs font-bold text-[#713B4B]">
                        Step {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#713B4B]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-[#A65F70]">
                      {item.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#713B4B]/80">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <div className="grid gap-6 sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#DDAEAD] bg-white p-6 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#713B4B] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#713B4B]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#713B4B]/75">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#DDAEAD] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[#713B4B]/70 sm:flex-row sm:px-6">
          <span className="font-semibold text-[#713B4B]">
            AI Resume-to-Job Matcher
          </span>
          <span>
            Powered by LightGBM, Sentence-Transformers (all-MiniLM-L6-v2), and
            Gemini
          </span>
        </div>
      </footer>
    </div>
  );
}
