"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export function Spinner({ label = "Loading...", className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-12 text-[#024944] ${className}`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#C7984F]" />
      {label && (
        <p className="text-sm font-medium text-[#024944]/80">{label}</p>
      )}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-[#812B4A]/35 bg-[#812B4A]/10 px-4 py-3 text-sm text-[#812B4A] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#812B4A]" />
        <span className="font-medium">{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#812B4A]/35 bg-white px-3 py-1.5 text-xs font-semibold text-[#812B4A] transition hover:bg-[#812B4A] hover:text-white sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[rgba(173,124,75,0.45)] bg-white px-6 py-12 text-center shadow-sm">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F7F8] text-[#024944]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-lg font-bold text-[#024944]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#293C7C]/80">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function FitBadge({ label }) {
  const styles = {
    "Good Fit":
      "border-[#024944]/30 bg-[#024944]/10 text-[#024944]",
    "Potential Fit":
      "border-[#293C7C]/30 bg-[#293C7C]/10 text-[#293C7C]",
    "No Fit":
      "border-[#812B4A]/30 bg-[#812B4A]/10 text-[#812B4A]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
        styles[label] ||
        "border-[rgba(173,124,75,0.35)] bg-[#F5F7F8] text-[#024944]"
      }`}
    >
      {label}
    </span>
  );
}

export function ScoreRing({ score = 0, size = 136 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const ringColor =
    clamped >= 70 ? "#024944" : clamped >= 40 ? "#C7984F" : "#812B4A";

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(173, 124, 75, 0.22)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold leading-none text-[#024944]">
          {clamped}
        </span>
        <span className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#AD7C4B]">
          / 100
        </span>
      </div>
    </div>
  );
}
