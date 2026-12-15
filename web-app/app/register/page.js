"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Sparkles, UserPlus } from "lucide-react";
import { ErrorBanner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          targetRole: targetRole.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }

      showToast("Account created! Welcome to AI Resume-to-Job Matcher.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7EEE5] px-4 py-10">
      <Link
        href="/"
        className="mb-6 flex items-center gap-2.5 text-center transition hover:opacity-90"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#713B4B] text-white shadow-sm">
          <Sparkles className="h-5 w-5" />
        </span>
        <span className="text-xl font-extrabold tracking-tight text-[#713B4B]">
          AI Resume-to-Job Matcher
        </span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-[#DDAEAD] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-[#713B4B]">
            Create Your Account
          </h1>
          <p className="mt-1 text-sm text-[#713B4B]/75">
            Start matching resumes with ML scoring and Gemini coaching.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <ErrorBanner message={error} />

          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Full Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Eman Naveed"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div>
            <label
              htmlFor="targetRole"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Target Role{" "}
              <span className="font-normal text-[#713B4B]/55">(Optional)</span>
            </label>
            <input
              id="targetRole"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Junior AI & Full-Stack Engineer"
              className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 text-sm text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-semibold text-[#713B4B]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-[#DDAEAD] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#713B4B] placeholder:text-[#713B4B]/40 focus:border-[#A65F70] focus:outline-none focus:ring-2 focus:ring-[#DDAEAD]/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#713B4B]/60 hover:text-[#713B4B]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#713B4B] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#A65F70] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Get Started
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#713B4B]/75">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-[#A65F70] underline-offset-2 hover:text-[#713B4B] hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
