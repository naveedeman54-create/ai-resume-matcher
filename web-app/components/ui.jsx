"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export function Spinner({ label = "Loading...", className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-12 text-[#713B4B] ${className}`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#A65F70]" />
      {label && <p className="text-sm font-medium text-[#713B4B]/80">{label}</p>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 sm:self-auto"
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDAEAD] bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F7EEE5] text-[#713B4B]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-lg font-bold text-[#713B4B]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#713B4B]/75">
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
      "border-emerald-200 bg-emerald-50 text-emerald-800",
    "Potential Fit":
      "border-amber-200 bg-amber-50 text-amber-800",
    "No Fit":
      "border-rose-200 bg-rose-50 text-rose-800",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[label] || "border-[#DDAEAD] bg-[#F7EEE5] text-[#713B4B]"
      }`}
    >
      {label}
    </span>
  );
}

export function ScoreRing({ score = 0, size = 132 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const ringColor =
    clamped >= 70 ? "#713B4B" : clamped >= 40 ? "#A65F70" : "#DDAEAD";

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
          stroke="#F7EEE5"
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
        <span className="text-3xl font-extrabold leading-none text-[#713B4B]">
          {clamped}
        </span>
        <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-[#713B4B]/65">
          / 100
        </span>
      </div>
    </div>
  );
}
