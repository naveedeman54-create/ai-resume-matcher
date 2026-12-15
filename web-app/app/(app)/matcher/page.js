"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, Sparkles, Wand2 } from "lucide-react";
import { AnalysisResultCard } from "@/components/AnalysisResultCard";
import { ErrorBanner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

const SAMPLE_DATA = {
  jobTitle: "Junior AI & Full-Stack Engineer",
  company: "NovaTech Labs",
  resumeText:
    "BS Robotics & AI student with hands-on experience in Python, C++, Machine Learning, PyTorch, scikit-learn, LightGBM, pandas, numpy, Next.js, React, Node.js, MongoDB, and Git. Built and deployed full-stack AI web applications on Vercel, engineered REST APIs with FastAPI, and trained semantic text-matching models using Sentence-Transformers.",
  jobDescriptionText:
    "We are hiring a Junior AI & Full-Stack Engineer to build production machine learning web applications. Required skills: Python, Machine Learning, Next.js, React, Node.js, MongoDB, Docker, AWS, TypeScript, REST API, and Git. Experience with LightGBM, FastAPI, and CI/CD pipelines is a strong plus.",
};

export default function MatcherPage() {
  const { showToast } = useToast();
  const resultRef = useRef(null);

  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [jobDescriptionText, setJobDescriptionText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);

  function handleLoadSample() {
    setJobTitle(SAMPLE_DATA.jobTitle);
    setCompany(SAMPLE_DATA.company);
    setResumeText(SAMPLE_DATA.resumeText);
    setJobDescriptionText(SAMPLE_DATA.jobDescriptionText);
    setError("");
    showToast("Sample resume and job description loaded.");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (jobTitle.trim().length < 2) {
      setError("Please enter a job title (at least 2 characters).");
      return;
    }
    if (resumeText.trim().length < 50) {
      setError("Resume text must be at least 50 characters long.");
      return;
    }
    if (jobDescriptionText.trim().length < 50) {
      setError("Job description text must be at least 50 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/analyses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          company: company.trim(),
          resumeText: resumeText.trim(),
          jobDescriptionText: jobDescriptionText.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to analyze resume. Please try again.");
        return;
      }

      setAnalysis(data.analysis);
      showToast("Analysis complete! Review your match score and suggestions.");
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      setError("Network error while contacting the analysis service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#713B4B] sm:text-3xl">
            Resume Matcher
          </h1>
          <p className="mt-1 text-sm text-[#713B4B]/75">
            Paste your resume and a target job description to get an instant
            ML fit score, skill gap breakdown, and Gemini bullet rewrites.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DDAEAD] bg-white px-4 py-2.5 text-sm font-bold text-[#713B4B] shadow-sm transition hover:border-[#A65F70] hover:bg-[#F7EEE5] disabled:opacity-60 sm:self-auto"
        >
          <FileText className="h-4 w-4 text-[#A65F70]" />
          Load Sample
        </button>
      </div>

      {/* Matcher Form Card */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm sm:p-6"
        noValidate
      >
        <ErrorBanner message={error} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="jobTitle"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Job Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="jobTitle"
              type="text"
              required
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Junior AI & Full-Stack Engineer"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div>
            <label
              htmlFor="company"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Company{" "}
              <span className="font-normal text-[#713B4B]/55">(Optional)</span>
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Acme AI"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>
        </div>

        {/* Side-by-side Textareas */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="resumeText"
                className="text-sm font-semibold text-[#713B4B]"
              >
                Resume Text <span className="text-rose-600">*</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  resumeText.trim().length >= 50
                    ? "text-emerald-700"
                    : "text-[#713B4B]/55"
                }`}
              >
                {resumeText.trim().length} chars (min 50)
              </span>
            </div>
            <textarea
              id="resumeText"
              rows={9}
              required
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume summary, skills, projects, and experience here..."
              className="w-full resize-y rounded-xl border border-[#DDAEAD] bg-white p-3.5 text-sm leading-relaxed text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="jobDescriptionText"
                className="text-sm font-semibold text-[#713B4B]"
              >
                Job Description <span className="text-rose-600">*</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  jobDescriptionText.trim().length >= 50
                    ? "text-emerald-700"
                    : "text-[#713B4B]/55"
                }`}
              >
                {jobDescriptionText.trim().length} chars (min 50)
              </span>
            </div>
            <textarea
              id="jobDescriptionText"
              rows={9}
              required
              value={jobDescriptionText}
              onChange={(e) => setJobDescriptionText(e.target.value)}
              placeholder="Paste the target job description and required skills here..."
              className="w-full resize-y rounded-xl border border-[#DDAEAD] bg-white p-3.5 text-sm leading-relaxed text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>
        </div>

        <div className="flex flex-col items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <p className="text-xs text-[#713B4B]/65">
            Daily quota: up to 20 AI analyses per day.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#713B4B] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#A65F70] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running ML &amp; Gemini Analysis...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                Analyze Match
              </>
            )}
          </button>
        </div>
      </form>

      {/* Loading State Card */}
      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DDAEAD] bg-white px-6 py-10 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F7EEE5] text-[#A65F70]">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#713B4B]">
            Scoring semantic fit &amp; generating bullet rewrites...
          </h3>
          <p className="mt-1 max-w-md text-xs text-[#713B4B]/70 sm:text-sm">
            Encoding embeddings with all-MiniLM-L6-v2, running LightGBM
            inference, and crafting tailored Gemini suggestions.
          </p>
        </div>
      )}

      {/* Result Card */}
      {!loading && analysis && (
        <div ref={resultRef}>
          <AnalysisResultCard
            analysis={analysis}
            onFeedbackUpdated={(updated) => setAnalysis(updated)}
          />
        </div>
      )}
    </div>
  );
}
