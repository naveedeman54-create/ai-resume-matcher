"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  History,
  Search,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { EmptyState, ErrorBanner, FitBadge, Spinner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

export default function HistoryPage() {
  const { showToast } = useToast();

  const [analyses, setAnalyses] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (activeSearch) {
        params.set("search", activeSearch);
      }

      const res = await fetch(`/api/analyses?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to load analysis history.");
        return;
      }

      setAnalyses(data.analyses || []);
      setPagination(
        data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }
      );
    } catch {
      setError("Network error while loading your history.");
    } finally {
      setLoading(false);
    }
  }, [page, activeSearch]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete analysis for "${title}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/analyses/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to delete analysis.", "error");
        return;
      }
      showToast("Analysis deleted.");
      fetchHistory();
    } catch {
      showToast("Network error while deleting analysis.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#713B4B] sm:text-3xl">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-[#713B4B]/75">
            Search, revisit, and manage all of your past resume-to-job matches.
          </p>
        </div>

        <Link
          href="/matcher"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#713B4B] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#A65F70] sm:self-auto"
        >
          <Wand2 className="h-4 w-4" />
          New Match
        </Link>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-[#DDAEAD] bg-white p-4 shadow-sm sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#713B4B]/50" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by job title, company, skill, or fit label..."
            className="w-full rounded-xl border border-[#DDAEAD] bg-white py-2.5 pl-10 pr-9 text-sm text-[#713B4B] placeholder:text-[#713B4B]/45 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#713B4B]/55 hover:text-[#713B4B]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#713B4B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#A65F70]"
        >
          Search
        </button>
      </form>

      <ErrorBanner message={error} onRetry={fetchHistory} />

      {loading ? (
        <Spinner label="Loading your analysis history..." />
      ) : analyses.length === 0 ? (
        <EmptyState
          icon={History}
          title={activeSearch ? "No matching analyses found" : "No analyses yet"}
          description={
            activeSearch
              ? `No past analyses matched "${activeSearch}". Try another keyword or clear your search.`
              : "Run your first resume-to-job match to build your history and track your progress."
          }
          action={
            activeSearch ? (
              <button
                type="button"
                onClick={handleClearSearch}
                className="rounded-xl border border-[#DDAEAD] bg-white px-4 py-2 text-sm font-bold text-[#713B4B] hover:bg-[#F7EEE5]"
              >
                Clear Search
              </button>
            ) : (
              <Link
                href="/matcher"
                className="inline-flex items-center gap-2 rounded-xl bg-[#713B4B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#A65F70]"
              >
                <Wand2 className="h-4 w-4" />
                Run First Analysis
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {analyses.map((item) => {
              const id = item._id;
              const dateStr = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "";

              return (
                <div
                  key={id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#DDAEAD] bg-white p-4 shadow-sm transition hover:border-[#A65F70] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <Link
                    href={`/history/${id}`}
                    className="group min-w-0 flex-1"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-extrabold text-[#713B4B] group-hover:text-[#A65F70] sm:text-lg">
                        {item.jobTitle}
                      </h2>
                      <FitBadge label={item.fitLabel} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#713B4B]/70">
                      {item.company && (
                        <span className="font-semibold text-[#713B4B]/85">
                          {item.company}
                        </span>
                      )}
                      <span>{dateStr}</span>
                      <span>
                        Matched: {item.matchedSkills?.length || 0} skills
                      </span>
                      <span>
                        Missing: {item.missingSkills?.length || 0} skills
                      </span>
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-3 border-t border-[#DDAEAD]/50 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="flex items-baseline gap-1 rounded-xl border border-[#DDAEAD] bg-[#F7EEE5] px-3 py-1.5">
                      <span className="text-lg font-extrabold text-[#713B4B]">
                        {item.matchScore}
                      </span>
                      <span className="text-xs font-semibold text-[#713B4B]/65">
                        /100
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/history/${id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDAEAD] bg-white px-3 py-2 text-xs font-bold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === id}
                        onClick={() => handleDelete(id, item.jobTitle)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                        aria-label={`Delete ${item.jobTitle}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingId === id ? "..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#DDAEAD] bg-white px-4 py-3 text-sm sm:flex-row">
              <p className="text-xs font-medium text-[#713B4B]/75">
                Showing page{" "}
                <span className="font-bold text-[#713B4B]">
                  {pagination.page}
                </span>{" "}
                of{" "}
                <span className="font-bold text-[#713B4B]">
                  {pagination.totalPages}
                </span>{" "}
                ({pagination.total} total)
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#DDAEAD] bg-white px-3 py-1.5 text-xs font-bold text-[#713B4B] transition hover:bg-[#F7EEE5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-[#DDAEAD] bg-white px-3 py-1.5 text-xs font-bold text-[#713B4B] transition hover:bg-[#F7EEE5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
