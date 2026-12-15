"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Check,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { EmptyState, ErrorBanner, Spinner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"];

const STATUS_BADGE_STYLES = {
  Saved: "border-[#DDAEAD] bg-[#F7EEE5] text-[#713B4B]",
  Applied: "border-sky-200 bg-sky-50 text-sky-800",
  Interview: "border-amber-200 bg-amber-50 text-amber-800",
  Offer: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function ApplicationsPage() {
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newStatus, setNewStatus] = useState("Saved");
  const [newNotes, setNewNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Inline notes edit state
  const [editingId, setEditingId] = useState(null);
  const [editNotes, setEditNotes] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "All") {
        params.set("status", statusFilter);
      }
      const query = params.toString() ? `?${params.toString()}` : "";
      const res = await fetch(`/api/applications${query}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to load applications.");
        return;
      }
      setApplications(data.applications || []);
    } catch {
      setError("Network error while loading applications.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreateError("");

    if (!newJobTitle.trim() || !newCompany.trim()) {
      setCreateError("Job title and company are required.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: newJobTitle.trim(),
          company: newCompany.trim(),
          status: newStatus,
          notes: newNotes.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCreateError(data.error || "Failed to create application.");
        return;
      }
      setNewJobTitle("");
      setNewCompany("");
      setNewStatus("Saved");
      setNewNotes("");
      setShowCreateForm(false);
      showToast("Application added to tracker!");
      fetchApplications();
    } catch {
      setCreateError("Network error while saving application.");
    } finally {
      setCreating(false);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    const previous = applications;
    setApplications((prev) =>
      prev.map((app) =>
        app._id === id ? { ...app, status: nextStatus } : app
      )
    );
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setApplications(previous);
        showToast(data.error || "Failed to update status.", "error");
        return;
      }
      showToast(`Status updated to ${nextStatus}.`);
      if (statusFilter !== "All" && statusFilter !== nextStatus) {
        fetchApplications();
      }
    } catch {
      setApplications(previous);
      showToast("Network error while updating status.", "error");
    }
  }

  function startEditingNotes(app) {
    setEditingId(app._id);
    setEditNotes(app.notes || "");
  }

  async function handleSaveNotes(id) {
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: editNotes.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to update notes.", "error");
        return;
      }
      setApplications((prev) =>
        prev.map((app) => (app._id === id ? data.application : app))
      );
      setEditingId(null);
      showToast("Notes updated.");
    } catch {
      showToast("Network error while updating notes.", "error");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Remove "${title}" from your application tracker?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to delete application.", "error");
        return;
      }
      setApplications((prev) => prev.filter((app) => app._id !== id));
      showToast("Application removed.");
    } catch {
      showToast("Network error while deleting application.", "error");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#713B4B] sm:text-3xl">
            Application Tracker
          </h1>
          <p className="mt-1 text-sm text-[#713B4B]/75">
            Track every role from Saved to Offer and keep notes on interviews
            and follow-ups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#713B4B] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#A65F70] sm:self-auto"
        >
          {showCreateForm ? (
            <>
              <X className="h-4 w-4" />
              Close Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add Application
            </>
          )}
        </button>
      </div>

      {/* Add Application Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm"
          noValidate
        >
          <h2 className="text-base font-bold text-[#713B4B]">
            Add New Application
          </h2>
          <ErrorBanner message={createError} />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="newJobTitle"
                className="mb-1 block text-xs font-semibold text-[#713B4B]"
              >
                Job Title <span className="text-rose-600">*</span>
              </label>
              <input
                id="newJobTitle"
                type="text"
                required
                value={newJobTitle}
                onChange={(e) => setNewJobTitle(e.target.value)}
                placeholder="e.g. ML Engineer"
                className="w-full rounded-xl border border-[#DDAEAD] px-3 py-2 text-sm text-[#713B4B] focus:border-[#A65F70] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="newCompany"
                className="mb-1 block text-xs font-semibold text-[#713B4B]"
              >
                Company <span className="text-rose-600">*</span>
              </label>
              <input
                id="newCompany"
                type="text"
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="e.g. OpenAI"
                className="w-full rounded-xl border border-[#DDAEAD] px-3 py-2 text-sm text-[#713B4B] focus:border-[#A65F70] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="newStatus"
                className="mb-1 block text-xs font-semibold text-[#713B4B]"
              >
                Status
              </label>
              <select
                id="newStatus"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3 py-2 text-sm text-[#713B4B] focus:border-[#A65F70] focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="newNotes"
              className="mb-1 block text-xs font-semibold text-[#713B4B]"
            >
              Notes
            </label>
            <textarea
              id="newNotes"
              rows={2}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Referral name, interview dates, salary range, or next steps..."
              className="w-full rounded-xl border border-[#DDAEAD] px-3 py-2 text-sm text-[#713B4B] focus:border-[#A65F70] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-xl border border-[#DDAEAD] bg-white px-4 py-2 text-xs font-bold text-[#713B4B] hover:bg-[#F7EEE5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#713B4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#A65F70] disabled:opacity-60"
            >
              {creating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Application"
              )}
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", ...STATUSES].map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "border-[#713B4B] bg-[#713B4B] text-white"
                  : "border-[#DDAEAD] bg-white text-[#713B4B] hover:border-[#A65F70] hover:bg-[#F7EEE5]"
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      <ErrorBanner message={error} onRetry={fetchApplications} />

      {loading ? (
        <Spinner label="Loading tracked applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={
            statusFilter === "All"
              ? "No applications tracked yet"
              : `No "${statusFilter}" applications`
          }
          description={
            statusFilter === "All"
              ? "Add a role manually or save directly from any Resume Matcher result."
              : `You currently have no applications marked as ${statusFilter}.`
          }
          action={
            <button
              type="button"
              onClick={() => {
                setStatusFilter("All");
                setShowCreateForm(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#713B4B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#A65F70]"
            >
              <Plus className="h-4 w-4" />
              Add Your First Application
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {applications.map((app) => {
            const isEditing = editingId === app._id;
            const updatedStr = app.updatedAt
              ? new Date(app.updatedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "";

            return (
              <div
                key={app._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-extrabold text-[#713B4B]">
                        {app.jobTitle}
                      </h3>
                      <p className="truncate text-sm font-medium text-[#713B4B]/75">
                        {app.company}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        STATUS_BADGE_STYLES[app.status] ||
                        STATUS_BADGE_STYLES.Saved
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  {/* Status Selector */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={`status-${app._id}`}
                      className="text-xs font-semibold text-[#713B4B]/70"
                    >
                      Stage:
                    </label>
                    <select
                      id={`status-${app._id}`}
                      value={app.status}
                      onChange={(e) =>
                        handleStatusChange(app._id, e.target.value)
                      }
                      className="rounded-lg border border-[#DDAEAD] bg-[#F7EEE5]/60 px-2.5 py-1 text-xs font-bold text-[#713B4B] focus:border-[#A65F70] focus:outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <span className="ml-auto text-[11px] text-[#713B4B]/55">
                      Updated {updatedStr}
                    </span>
                  </div>

                  {/* Notes Section */}
                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="w-full rounded-xl border border-[#A65F70] bg-white p-2.5 text-xs text-[#713B4B] focus:outline-none"
                        placeholder="Add notes..."
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-[#DDAEAD] px-2.5 py-1 text-xs font-semibold text-[#713B4B] hover:bg-[#F7EEE5]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingEdit}
                          onClick={() => handleSaveNotes(app._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#713B4B] px-3 py-1 text-xs font-bold text-white hover:bg-[#A65F70] disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {savingEdit ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#DDAEAD]/60 bg-[#F7EEE5]/50 p-3 text-xs leading-relaxed text-[#713B4B]/85">
                      {app.notes || (
                        <span className="italic text-[#713B4B]/50">
                          No notes added yet.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DDAEAD]/50 pt-3">
                  <div className="flex items-center gap-2">
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => startEditingNotes(app)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DDAEAD] bg-white px-2.5 py-1.5 text-xs font-bold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Notes
                      </button>
                    )}

                    {app.analysisId && (
                      <Link
                        href={`/history/${app.analysisId}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DDAEAD] bg-white px-2.5 py-1.5 text-xs font-bold text-[#A65F70] transition hover:bg-[#F7EEE5]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Analysis
                      </Link>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(app._id, app.jobTitle)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
