"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Save, UserCircle } from "lucide-react";
import { useCurrentUser } from "@/components/ProtectedShell";
import { ErrorBanner, Spinner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

export default function ProfilePage() {
  const { setUser } = useCurrentUser();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to load profile.");
        return;
      }
      setProfile(data.user);
      setName(data.user.name || "");
      setTargetRole(data.user.targetRole || "");
    } catch {
      setError("Network error while loading profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          targetRole: targetRole.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to update profile.");
        return;
      }
      setProfile(data.user);
      setUser(data.user);
      showToast("Profile updated successfully!");
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Spinner label="Loading your profile..." />;
  }

  const joinedDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#713B4B] sm:text-3xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-[#713B4B]/75">
          Manage your account name and target career role.
        </p>
      </div>

      <div className="rounded-2xl border border-[#DDAEAD] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-4 border-b border-[#DDAEAD]/70 pb-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#713B4B] text-white">
            <UserCircle className="h-8 w-8" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-[#713B4B]">
              {profile?.name}
            </h2>
            <p className="truncate text-sm text-[#713B4B]/75">
              {profile?.email}
            </p>
            {joinedDate && (
              <p className="mt-0.5 text-xs text-[#713B4B]/55">
                Member since {joinedDate}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <ErrorBanner message={error} onRetry={fetchProfile} />

          <div>
            <label
              htmlFor="profileEmail"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Email Address
            </label>
            <input
              id="profileEmail"
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-[#DDAEAD]/70 bg-[#F7EEE5]/60 px-3.5 py-2.5 text-sm text-[#713B4B]/70"
            />
          </div>

          <div>
            <label
              htmlFor="profileName"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Full Name
            </label>
            <input
              id="profileName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div>
            <label
              htmlFor="profileTargetRole"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Target Role
            </label>
            <input
              id="profileTargetRole"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Junior AI & Full-Stack Engineer"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#713B4B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#A65F70] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
