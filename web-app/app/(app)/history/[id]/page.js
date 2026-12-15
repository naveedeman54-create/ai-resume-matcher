"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { AnalysisResultCard } from "@/components/AnalysisResultCard";
import { ErrorBanner, Spinner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

export default function AnalysisDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params?.id;

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchAnalysis = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/analyses/${id}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Analysis not found.");
        return;
      }
      setAnalysis(data.analysis);
    } catch {
      setError("Network error while loading this analysis.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this analysis?")) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/analyses/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to delete analysis.", "error");
        return;
      }
      showToast("Analysis deleted.");
      router.push("/history");
    } catch {
      showToast("Network error while deleting analysis.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/history"
          className="inline-flex items-center gap-2 rounded-xl border border-[#DDAEAD] bg-white px-4 py-2 text-sm font-bold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to History
        </Link>

        {analysis && (
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting..." : "Delete Analysis"}
          </button>
        )}
      </div>

      <ErrorBanner message={error} onRetry={fetchAnalysis} />

      {loading ? (
        <Spinner label="Loading analysis details..." />
      ) : analysis ? (
        <>
          <AnalysisResultCard
            analysis={analysis}
            onFeedbackUpdated={(updated) => setAnalysis(updated)}
          />

          {/* Original Inputs Preview */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#A65F70]">
                Submitted Resume Text
              </h3>
              <p className="max-h-72 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-[#713B4B]/85">
                {analysis.resumeText}
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#A65F70]">
                Submitted Job Description
              </h3>
              <p className="max-h-72 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-[#713B4B]/85">
                {analysis.jobDescriptionText}
              </p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
