"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  BarChart3,
  Briefcase,
  FileCheck2,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { useCurrentUser } from "@/components/ProtectedShell";
import { EmptyState, ErrorBanner, Spinner } from "@/components/ui";

const FIT_COLORS = {
  "Good Fit": "#713B4B",
  "Potential Fit": "#A65F70",
  "No Fit": "#DDAEAD",
};

export default function DashboardPage() {
  const { user } = useCurrentUser();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to load dashboard insights.");
        return;
      }
      setStats(data);
    } catch {
      setError("Network error while loading dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return <Spinner label="Loading your analytics dashboard..." />;
  }

  const totalTrackedApps = stats?.applicationStatusCounts
    ? Object.values(stats.applicationStatusCounts).reduce((a, b) => a + b, 0)
    : 0;

  const fitPieData = stats?.fitDistribution
    ? Object.entries(stats.fitDistribution)
        .map(([name, value]) => ({ name, value }))
        .filter((entry) => entry.value > 0)
    : [];

  const trendData = (stats?.recentScoreTrend || []).map((item, idx) => ({
    name:
      item.jobTitle.length > 14
        ? `${item.jobTitle.slice(0, 14)}…`
        : item.jobTitle || `#${idx + 1}`,
    fullTitle: item.jobTitle,
    score: item.matchScore,
  }));

  const missingSkillsData = stats?.topMissingSkills || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#713B4B] sm:text-3xl">
            Welcome back, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-1 text-sm text-[#713B4B]/75">
            {user?.targetRole
              ? `Targeting: ${user.targetRole}`
              : "Track your resume match scores, skill gaps, and application momentum."}
          </p>
        </div>

        <Link
          href="/matcher"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#713B4B] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#A65F70] sm:self-auto"
        >
          <Wand2 className="h-4 w-4" />
          New Match Analysis
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={fetchStats} />

      {stats && (
        <>
          {/* KPI Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#713B4B]/70">
                  Total Analyses
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7EEE5] text-[#713B4B]">
                  <FileCheck2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#713B4B]">
                {stats.totalAnalyses}
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#713B4B]/70">
                  Average Match Score
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7EEE5] text-[#A65F70]">
                  <TrendingUp className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#713B4B]">
                {stats.averageMatchScore}
                <span className="text-base font-semibold text-[#713B4B]/60">
                  {" "}
                  / 100
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#713B4B]/70">
                  Good Fit Matches
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7EEE5] text-[#713B4B]">
                  <Award className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#713B4B]">
                {stats.fitDistribution?.["Good Fit"] || 0}
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#713B4B]/70">
                  Tracked Applications
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7EEE5] text-[#A65F70]">
                  <Briefcase className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#713B4B]">
                {totalTrackedApps}
              </p>
            </div>
          </div>

          {stats.totalAnalyses === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No analytics data yet"
              description="Run your first resume-to-job match to unlock Fit Label distributions, Score Trends, and your Top Missing Skills chart."
              action={
                <Link
                  href="/matcher"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#713B4B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#A65F70]"
                >
                  <Wand2 className="h-4 w-4" />
                  Go to Resume Matcher
                </Link>
              }
            />
          ) : (
            <>
              {/* Charts Row 1: Score Trend + Fit Distribution */}
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm lg:col-span-2">
                  <h2 className="text-base font-bold text-[#713B4B]">
                    Recent Match Score Trend
                  </h2>
                  <p className="mt-0.5 text-xs text-[#713B4B]/65">
                    Your latest {trendData.length} analyses scored 0–100
                  </p>
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={trendData}
                        margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="scoreFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#A65F70"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="#DDAEAD"
                              stopOpacity={0.05}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#DDAEAD"
                          strokeOpacity={0.45}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#713B4B", fontSize: 11 }}
                          axisLine={{ stroke: "#DDAEAD" }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fill: "#713B4B", fontSize: 11 }}
                          axisLine={{ stroke: "#DDAEAD" }}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#DDAEAD",
                            borderRadius: "12px",
                            color: "#713B4B",
                            fontSize: "12px",
                          }}
                          formatter={(value) => [`${value} / 100`, "Match Score"]}
                        />
                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#713B4B"
                          strokeWidth={2.5}
                          fill="url(#scoreFill)"
                          activeDot={{ r: 5, fill: "#A65F70" }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Fit Label Distribution Pie Chart */}
                <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
                  <h2 className="text-base font-bold text-[#713B4B]">
                    Fit Label Distribution
                  </h2>
                  <p className="mt-0.5 text-xs text-[#713B4B]/65">
                    Breakdown across LightGBM predictions
                  </p>
                  <div className="mt-4 h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={fitPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={78}
                          paddingAngle={3}
                        >
                          {fitPieData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={FIT_COLORS[entry.name] || "#A65F70"}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#DDAEAD",
                            borderRadius: "12px",
                            color: "#713B4B",
                            fontSize: "12px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs font-semibold text-[#713B4B]">
                    {Object.entries(FIT_COLORS).map(([label, color]) => (
                      <span key={label} className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        {label}: {stats.fitDistribution?.[label] || 0}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Charts Row 2: Top Missing Skills + Application Pipeline */}
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm lg:col-span-2">
                  <h2 className="text-base font-bold text-[#713B4B]">
                    Top Missing Skills
                  </h2>
                  <p className="mt-0.5 text-xs text-[#713B4B]/65">
                    Most frequent skill gaps across your job analyses
                  </p>
                  {missingSkillsData.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#713B4B]/65">
                      No missing skills recorded across your analyses yet.
                    </p>
                  ) : (
                    <div className="mt-4 h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={missingSkillsData}
                          layout="vertical"
                          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#DDAEAD"
                            strokeOpacity={0.45}
                            horizontal={false}
                          />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                            tick={{ fill: "#713B4B", fontSize: 11 }}
                            axisLine={{ stroke: "#DDAEAD" }}
                            tickLine={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="skill"
                            width={110}
                            tick={{ fill: "#713B4B", fontSize: 12 }}
                            axisLine={{ stroke: "#DDAEAD" }}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#FFFFFF",
                              borderColor: "#DDAEAD",
                              borderRadius: "12px",
                              color: "#713B4B",
                              fontSize: "12px",
                            }}
                            formatter={(value) => [value, "Jobs Requiring Skill"]}
                          />
                          <Bar
                            dataKey="count"
                            fill="#A65F70"
                            radius={[0, 8, 8, 0]}
                            barSize={22}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Application Status Summary */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#DDAEAD] bg-white p-5 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-[#713B4B]">
                      Application Pipeline
                    </h2>
                    <p className="mt-0.5 text-xs text-[#713B4B]/65">
                      Current status of your tracked roles
                    </p>

                    <div className="mt-4 space-y-2.5">
                      {Object.entries(stats.applicationStatusCounts || {}).map(
                        ([status, count]) => (
                          <div
                            key={status}
                            className="flex items-center justify-between rounded-xl border border-[#DDAEAD]/70 bg-[#F7EEE5]/55 px-3.5 py-2.5"
                          >
                            <span className="text-sm font-semibold text-[#713B4B]">
                              {status}
                            </span>
                            <span className="rounded-full bg-[#713B4B] px-2.5 py-0.5 text-xs font-bold text-white">
                              {count}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <Link
                    href="/applications"
                    className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[#DDAEAD] bg-white px-4 py-2.5 text-xs font-bold text-[#713B4B] transition hover:border-[#A65F70] hover:bg-[#F7EEE5]"
                  >
                    Manage Applications
                  </Link>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
