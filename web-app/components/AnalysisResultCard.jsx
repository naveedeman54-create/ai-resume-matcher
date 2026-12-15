"use client";

import { useState } from "react";
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { FitBadge, ScoreRing } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

export function AnalysisResultCard({ analysis, onFeedbackUpdated }) {
  const { showToast } = useToast();

  const [savingApp, setSavingApp] = useState(false);
  const [savedToTracker, setSavedToTracker] = useState(false);
  const [feedbackValue, setFeedbackValue] = useState(
    analysis?.feedback?.wasHelpful ?? null
  );
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  if (!analysis) return null;

  const analysisId = analysis._id || analysis.id;
  const confidencePct = Math.round((analysis.confidence ?? 0) * 100);
  const similarityPct = Math.round(
    Math.max(0, Math.min(1, analysis.semanticSimilarity ?? 0)) * 100
  );

  async function handleSaveToTracker() {
    setSavingApp(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId,
          jobTitle: analysis.jobTitle,
          company: analysis.company || "Target Company",
          status: "Saved",
          notes: `Match Score: ${analysis.matchScore}/100 (${analysis.fitLabel})`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Could not save to application tracker.", "error");
        return;
      }
      setSavedToTracker(true);
      showToast("Saved to your Application Tracker!");
    } catch {
      showToast("Network error while saving application.", "error");
    } finally {
      setSavingApp(false);
    }
  }

  async function handleFeedback(wasHelpful) {
    if (!analysisId) return;
    setSubmittingFeedback(true);
    try {
      const res = await fetch(`/api/analyses/${analysisId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wasHelpful }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to record feedback.", "error");
        return;
      }
      setFeedbackValue(wasHelpful);
      onFeedbackUpdated?.(data.analysis);
      showToast("Thanks! Your feedback helps evaluate model accuracy.");
    } catch {
      showToast("Network error while submitting feedback.", "error");
    } finally {
      setSubmittingFeedback(false);
    }
  }

  async function handleCopyBullet(text, idx) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      showToast("Bullet suggestion copied to clipboard.");
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      showToast("Could not copy to clipboard.", "error");
    }
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm sm:p-7">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-[#DDAEAD]/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#713B4B] sm:text-2xl">
              {analysis.jobTitle}
            </h2>
            <FitBadge label={analysis.fitLabel} />
          </div>
          {analysis.company && (
            <p className="mt-1 text-sm font-medium text-[#713B4B]/75">
              {analysis.company}
            </p>
          )}
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#DDAEAD] bg-[#F7EEE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#713B4B]">
            <Cpu className="h-3 w-3 text-[#A65F70]" />
            Model: {analysis.modelVersion || "lgbm-minilm-v1.0"}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveToTracker}
          disabled={savingApp || savedToTracker}
          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition ${
            savedToTracker
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : "bg-[#713B4B] text-white hover:bg-[#A65F70] disabled:opacity-60"
          }`}
        >
          {savedToTracker ? (
            <>
              <Check className="h-4 w-4" />
              Saved to Tracker
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4" />
              {savingApp ? "Saving..." : "Save to Application Tracker"}
            </>
          )}
        </button>
      </div>

      {/* Score Gauge + Metrics */}
      <div className="grid items-center gap-6 md:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DDAEAD]/70 bg-[#F7EEE5]/60 p-5">
          <ScoreRing score={analysis.matchScore} />
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#713B4B]/70">
            Overall Match Score
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">
          <div className="rounded-2xl border border-[#DDAEAD]/70 bg-[#F7EEE5]/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#713B4B]/70">
              Model Confidence
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#713B4B]">
              {confidencePct}%
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DDAEAD]/40">
              <div
                className="h-full rounded-full bg-[#713B4B]"
                style={{ width: `${confidencePct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDAEAD]/70 bg-[#F7EEE5]/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#713B4B]/70">
              Semantic Similarity
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#A65F70]">
              {similarityPct}%
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DDAEAD]/40">
              <div
                className="h-full rounded-full bg-[#A65F70]"
                style={{ width: `${similarityPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDAEAD]/70 bg-white p-4 sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#713B4B]/70">
              Skill Coverage Summary
            </p>
            <p className="mt-1.5 text-sm text-[#713B4B]/85">
              Matched{" "}
              <span className="font-bold text-emerald-700">
                {analysis.matchedSkills?.length || 0}
              </span>{" "}
              detected skills and identified{" "}
              <span className="font-bold text-rose-700">
                {analysis.missingSkills?.length || 0}
              </span>{" "}
              missing skills from the job description.
            </p>
          </div>
        </div>
      </div>

      {/* Matched & Missing Skills */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Matched Skills ({analysis.matchedSkills?.length || 0})
          </div>
          {analysis.matchedSkills?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysis.matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-emerald-200 bg-emerald-100/80 px-3 py-1 text-xs font-semibold text-emerald-900"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-900/70">
              No overlapping technical skills from the skills catalog were
              detected.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-rose-900">
            <XCircle className="h-4 w-4 text-rose-600" />
            Missing Skills ({analysis.missingSkills?.length || 0})
          </div>
          {analysis.missingSkills?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysis.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-rose-200 bg-rose-100/80 px-3 py-1 text-xs font-semibold text-rose-900"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-rose-900/70">
              Great job! No missing skills were detected from the job
              description.
            </p>
          )}
        </div>
      </div>

      {/* AI Rewrite Suggestions */}
      <div className="rounded-2xl border border-[#DDAEAD] bg-[#F7EEE5]/50 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#A65F70]" />
          <h3 className="text-base font-bold text-[#713B4B]">
            AI Resume Bullet Rewrite Suggestions
          </h3>
        </div>
        <ul className="space-y-3">
          {(analysis.rewriteSuggestions || []).map((suggestion, idx) => (
            <li
              key={idx}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#DDAEAD]/80 bg-white p-3.5 text-sm leading-relaxed text-[#713B4B]"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#713B4B] text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <span>{suggestion}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyBullet(suggestion, idx)}
                className="shrink-0 rounded-lg border border-[#DDAEAD] p-1.5 text-[#713B4B]/70 transition hover:border-[#A65F70] hover:bg-[#F7EEE5] hover:text-[#713B4B]"
                aria-label={`Copy suggestion ${idx + 1}`}
              >
                {copiedIdx === idx ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Feedback Bar */}
      <div className="flex flex-col items-start justify-between gap-3 border-t border-[#DDAEAD]/70 pt-4 sm:flex-row sm:items-center">
        <p className="text-sm font-semibold text-[#713B4B]">
          Was this prediction accurate?
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={submittingFeedback}
            onClick={() => handleFeedback(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              feedbackValue === true
                ? "border-emerald-300 bg-emerald-600 text-white"
                : "border-[#DDAEAD] bg-white text-[#713B4B] hover:border-[#A65F70] hover:bg-[#F7EEE5]"
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            Yes, Accurate
          </button>
          <button
            type="button"
            disabled={submittingFeedback}
            onClick={() => handleFeedback(false)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              feedbackValue === false
                ? "border-rose-300 bg-rose-600 text-white"
                : "border-[#DDAEAD] bg-white text-[#713B4B] hover:border-[#A65F70] hover:bg-[#F7EEE5]"
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            Not Accurate
          </button>
        </div>
      </div>
    </section>
  );
}
