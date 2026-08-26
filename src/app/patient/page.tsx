"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import { RoleShell } from "@/components/layout/role-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SymptomChart, SymptomChartPoint } from "@/components/healthcare/symptom-chart";
import { useAuth } from "@/components/auth/auth-context";
import { patientNavItems } from "@/lib/patient-nav";
import { safeFetchJson } from "@/lib/api-client";
import { HealthTrend } from "@/lib/scoring";

interface RecentCheckInItem {
  id: string;
  date: string;
  displayDate: string;
  completed: boolean;
}

interface DashboardPatientData {
  patient: {
    id: string;
    name: string;
    email: string;
    condition?: string;
  };
  status: HealthTrend | string;
  trend: HealthTrend | string;
  delta: number | null;
  completedCheckIns: number;
  totalCheckIns: number;
  streak: number;
  isCompletedToday: boolean;
  lastCheckIn: string | null;
  lastCheckInFormatted: string;
  currentSymptomIndex: number | null;
  currentAdherenceIndex: number | null;
  currentScore: number | null;
  symptomChartData: SymptomChartPoint[];
  recentCheckIns: RecentCheckInItem[];
}

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardPatientData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const patientParam = user?.id || user?.email ? `?patientId=${encodeURIComponent(user.id || user.email)}` : "";
      const res = await safeFetchJson<{ data?: DashboardPatientData; error?: string }>(
        `/api/patient/dashboard${patientParam}`
      );

      if (res.ok && res.data && res.data.data) {
        setData(res.data.data);
      } else {
        setError(res.error || res.data?.error || "Failed to load dashboard data.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error loading dashboard.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Derive time-of-day greeting
  const getGreeting = (name: string) => {
    const hour = new Date().getHours();
    const timeGreeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const firstName = name.split(" ")[0] || "Patient";
    return `${timeGreeting}, ${firstName}`;
  };

  // Helper for trend presentation
  const getTrendPresentation = (trend?: string, completedCount: number = 0) => {
    switch (trend) {
      case "Improving":
        return {
          icon: ArrowUpRight,
          trendBadge: "↗ Improving",
          badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          accentColor: "#34D399",
          headline: "Your symptoms are improving",
          description:
            "Your recent check-ins show positive recovery progress. Continue adhering to your prescribed medication and activity plan."
        };
      case "Deteriorating":
        return {
          icon: ArrowDownRight,
          trendBadge: "↘ Deteriorating",
          badgeClass: "bg-rose-500/10 text-rose-400 border-rose-500/30",
          accentColor: "#FB7185",
          headline: "Your symptoms have been getting worse",
          description:
            "Your recent symptom score has decreased compared to your previous week. If you feel increased discomfort, reach out to your care team."
        };
      case "Stable":
        return {
          icon: ArrowRight,
          trendBadge: "→ Stable",
          badgeClass: "bg-blue-500/10 text-blue-400 border-blue-500/30",
          accentColor: "#60A5FA",
          headline: "Your symptoms have been stable",
          description:
            "Your symptom levels are holding steady within your expected baseline parameters. Keep logging daily."
        };
      case "Building baseline…":
      default:
        return {
          icon: Layers,
          trendBadge: "Building baseline…",
          badgeClass: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          accentColor: "#FBBF24",
          headline: "Building your health baseline",
          description: `Complete a few more daily check-ins (${completedCount} of 5 completed) to calculate your personalized recovery trend.`
        };
    }
  };

  const patientName = data?.patient?.name || user?.name || "Avery Stone";
  const condition = data?.patient?.condition || "General Monitoring & Recovery";
  const trend = (data?.trend || data?.status || "Building baseline…") as string;
  const completedCheckIns = data?.completedCheckIns ?? 0;
  const streak = data?.streak ?? 0;
  const isCompletedToday = data?.isCompletedToday ?? false;
  const trendInfo = getTrendPresentation(trend, completedCheckIns);
  const TrendIcon = trendInfo.icon;

  return (
    <RoleShell
      role="patient"
      title="Patient Dashboard"
      description="Monitor your daily recovery trend and complete required health check-ins."
      navItems={patientNavItems}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* ── Error State ── */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6 text-rose-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-rose-200">Unable to load your dashboard</p>
                <p className="text-xs text-rose-300/80">{error}</p>
              </div>
            </div>
            <Button
              onClick={() => loadDashboard()}
              variant="outline"
              size="sm"
              className="gap-2 border-rose-500/30 text-rose-200 hover:bg-rose-500/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </Button>
          </motion.div>
        )}

        {/* ── Loading Skeletons ── */}
        {loading && !data && (
          <div className="space-y-6">
            {/* Header skeleton */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <Skeleton className="h-8 w-64 bg-white/[0.06]" />
                <Skeleton className="h-4 w-40 bg-white/[0.04]" />
              </div>
              <Skeleton className="h-10 w-36 rounded-xl bg-white/[0.06]" />
            </div>

            {/* Hero cards skeleton */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Skeleton className="h-56 rounded-3xl bg-white/[0.04] lg:col-span-7" />
              <Skeleton className="h-56 rounded-3xl bg-white/[0.04] lg:col-span-5" />
            </div>

            {/* Main content skeleton */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Skeleton className="h-80 rounded-3xl bg-white/[0.04] lg:col-span-8" />
              <Skeleton className="h-80 rounded-3xl bg-white/[0.04] lg:col-span-4" />
            </div>
          </div>
        )}

        {/* ── Active Dashboard View ── */}
        {data && (
          <>
            {/* Header & Greeting Section */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-white/[0.06] bg-[#0D0D0F] p-6 shadow-sm sm:flex-row sm:items-center sm:p-8"
            >
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {getGreeting(patientName)}
                </h1>
                <p className="mt-1 text-xs text-text-muted sm:text-sm">
                  {condition} · Total Completed Logs: <span className="font-semibold text-foreground">{completedCheckIns}</span>
                </p>
              </div>

              {/* Secondary Streak Badge */}
              <div className="flex items-center gap-2 self-start rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 sm:self-center">
                <Flame className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="text-xs font-bold text-amber-300">
                    {streak}-Day Streak
                  </p>
                  <p className="text-[10px] text-amber-400/70">
                    {streak > 0 ? "Consistent daily logging" : "Start your streak today"}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* ── Hero Grid: Trend Status & Daily Check-In CTA ── */}
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Trend Status Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="flex flex-col justify-between rounded-3xl border border-white/[0.06] bg-[#111113] p-6 shadow-md lg:col-span-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      Current Health Trend
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${trendInfo.badgeClass}`}
                    >
                      <TrendIcon className="h-3.5 w-3.5" />
                      <span>{trendInfo.trendBadge}</span>
                    </span>
                  </div>

                  <div className="mt-4">
                    <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      {trendInfo.headline}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
                      {trendInfo.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-white/[0.06] pt-4">
                  <div>
                    <span className="text-[11px] text-text-muted">Latest Symptom Index</span>
                    <p className="text-lg font-black tracking-tight text-foreground">
                      {typeof data.currentSymptomIndex === "number"
                        ? `${data.currentSymptomIndex.toFixed(0)} / 100`
                        : "—"}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] text-text-muted">Treatment Adherence</span>
                    <p className="text-lg font-black tracking-tight text-foreground">
                      {typeof data.currentAdherenceIndex === "number"
                        ? `${data.currentAdherenceIndex.toFixed(0)}%`
                        : "—"}
                    </p>
                  </div>

                  <div className="ml-auto text-right">
                    <span className="text-[11px] text-text-muted">Last Recorded Log</span>
                    <p className="text-xs font-medium text-text-secondary">
                      {data.lastCheckInFormatted}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Today's Check-In CTA Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="flex flex-col justify-between space-y-4 rounded-3xl border border-white/[0.06] bg-[#111113] p-6 shadow-md lg:col-span-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl"
                        style={{
                          background: isCompletedToday
                            ? "rgba(52,211,153,0.12)"
                            : "rgba(251,191,36,0.12)",
                          color: isCompletedToday ? "#34D399" : "#FBBF24"
                        }}
                      >
                        {isCompletedToday ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Clock className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">Daily Check-In</p>
                        <p className="text-[11px] text-text-muted">
                          {isCompletedToday ? "Today is recorded" : "Pending for today"}
                        </p>
                      </div>
                    </div>

                    <Badge variant={isCompletedToday ? "recovery" : "warning"}>
                      {isCompletedToday ? "Completed" : "Pending"}
                    </Badge>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-text-secondary sm:text-sm">
                    {isCompletedToday
                      ? "You have completed today's daily log. Your response data has been analyzed and sent to your clinical team."
                      : "Record your daily symptoms, medication adherence, and vitals to keep your recovery trajectory updated."}
                  </p>
                </div>

                <div className="pt-2">
                  <Button
                    asChild
                    variant={isCompletedToday ? "secondary" : "recovery"}
                    className="w-full h-11 text-xs sm:text-sm font-semibold gap-2"
                  >
                    <Link href="/patient/check-in">
                      {isCompletedToday ? "Review Today's Answers" : "Start Today's Check-In"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </div>

            {/* ── Main Section: Symptom Index Chart & Recent Check-Ins ── */}
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Symptom Index Chart */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="lg:col-span-8"
              >
                <SymptomChart
                  data={data.symptomChartData}
                  title="Symptom Index Trajectory"
                  description="Daily symptom scores (0–100 scale; 100 = symptom-free) with 7-day EMA trend smoothing."
                />
              </motion.div>

              {/* Recent Check-Ins Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-col justify-between rounded-3xl border border-white/[0.06] bg-[#0D0D0F] p-6 shadow-sm lg:col-span-4"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-text-muted" />
                      <h3 className="text-sm font-bold text-foreground">Recent Check-Ins</h3>
                    </div>
                    <span className="text-[11px] font-medium text-text-muted">
                      Last 7 days
                    </span>
                  </div>

                  {data.recentCheckIns.length === 0 ? (
                    <div className="flex h-48 flex-col items-center justify-center p-4 text-center text-xs text-text-muted">
                      <Clock className="h-7 w-7 text-text-muted/60 mb-2" />
                      <p className="font-semibold text-text-secondary">No check-in history yet</p>
                      <p className="mt-1">Complete your first daily check-in to begin tracking.</p>
                    </div>
                  ) : (
                    <div className="mt-3 divide-y divide-white/[0.04]">
                      {data.recentCheckIns.map((ci) => (
                        <div
                          key={ci.id}
                          className="flex items-center justify-between py-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                ci.completed ? "bg-emerald-400 shadow-sm shadow-emerald-500/50" : "bg-zinc-600"
                              }`}
                            />
                            <span className="font-medium text-foreground">
                              {ci.displayDate}
                            </span>
                          </div>

                          <Badge
                            variant={ci.completed ? "recovery" : "ghost"}
                            className="text-[10px] py-0 px-2"
                          >
                            {ci.completed ? "Completed" : "Missed"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] text-text-muted">
                  <p>
                    Daily consistency helps provide accurate clinical trends for your physician.
                  </p>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </RoleShell>
  );
}
