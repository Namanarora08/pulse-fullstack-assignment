"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDownRight,
  Minus,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Calendar,
  HeartPulse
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
import { HEALTH_COLORS } from "@/lib/colors";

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

  const getFormattedToday = () => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric"
    }).format(new Date()).toUpperCase();
  };

  // Helper for trend presentation
  const getTrendPresentation = (trend?: string, completedCount: number = 0) => {
    switch (trend) {
      case "Improving":
        return {
          icon: ArrowUpRight,
          trendBadge: "Improving",
          badgeVariant: "improving" as const,
          accentColor: HEALTH_COLORS.improving.primary,
          headline: "Your recovery is trending positive",
          description:
            "Your 7-day EMA symptom score is steadily improving. Continue following your prescribed treatment routine."
        };
      case "Deteriorating":
        return {
          icon: ArrowDownRight,
          trendBadge: "Deteriorating",
          badgeVariant: "deteriorating" as const,
          accentColor: HEALTH_COLORS.deteriorating.primary,
          headline: "Your symptoms indicate increased severity",
          description:
            "Your recent symptom score has decreased compared to your earlier baseline. Your clinical team has been notified."
        };
      case "Stable":
        return {
          icon: Minus,
          trendBadge: "Stable",
          badgeVariant: "stable" as const,
          accentColor: HEALTH_COLORS.stable.primary,
          headline: "Your health trajectory is stable",
          description:
            "Your daily symptom levels remain consistent and within normal post-treatment variation."
        };
      case "Building baseline…":
      default:
        return {
          icon: Layers,
          trendBadge: "Building baseline…",
          badgeVariant: "baseline" as const,
          accentColor: HEALTH_COLORS.baseline.primary,
          headline: "Establishing your health baseline",
          description: `Log your daily check-in (${completedCount} of 5 recorded) so our clinical algorithms can establish your trajectory.`
        };
    }
  };

  const patientName = data?.patient?.name || user?.name || "Avery Stone";
  const condition = data?.patient?.condition || "Post-Operative Recovery";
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
      description="Monitor your recovery trajectory and complete your daily health logs."
      navItems={patientNavItems}
    >
      <div className="space-y-6">
        {/* ── Error State ── */}
        {error && !loading && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#FF453A]/30 bg-[#FF453A]/10 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-[#FF453A] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#FF453A]">Unable to load your dashboard</p>
                <p className="text-xs text-zinc-400">{error}</p>
              </div>
            </div>
            <Button
              onClick={() => loadDashboard()}
              variant="outline"
              size="sm"
              className="gap-2 border-[#FF453A]/30 text-white hover:bg-[#FF453A]/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        )}

        {/* ── Loading Skeletons ── */}
        {loading && !data && (
          <div className="space-y-5">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 bg-white/[0.04]" />
              <Skeleton className="h-8 w-64 bg-white/[0.06]" />
            </div>
            <div className="grid gap-4 md:grid-cols-12">
              <Skeleton className="h-48 rounded-2xl bg-white/[0.04] md:col-span-8" />
              <Skeleton className="h-48 rounded-2xl bg-white/[0.04] md:col-span-4" />
            </div>
            <Skeleton className="h-80 rounded-2xl bg-white/[0.04]" />
          </div>
        )}

        {/* ── Active Dashboard View ── */}
        {data && (
          <>
            {/* Header: Editorial date & greeting */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-zinc-400">
                  {getFormattedToday()}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-0.5">
                  {getGreeting(patientName)}
                </h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Condition: <span className="text-zinc-200 font-medium">{condition}</span>
                </p>
              </div>

              {/* Streak Pill */}
              <div className="flex items-center gap-2.5 rounded-xl border border-[#FF9500]/30 bg-[#FF9500]/10 px-3.5 py-2 self-start sm:self-auto shadow-sm shadow-[#FF9500]/15">
                <Flame className="h-4 w-4 text-[#FF9500] shrink-0" />
                <div className="text-left">
                  <p className="text-xs font-bold text-[#FF9500] leading-none">
                    {streak}-Day Streak
                  </p>
                  <p className="text-[10px] text-zinc-300 mt-0.5">
                    {streak > 0 ? "Daily logs active" : "Start your streak today"}
                  </p>
                </div>
              </div>
            </div>

            {/* ── Top Summary Grid ── */}
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Primary Symptom Status Card */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 sm:p-6 lg:col-span-7 flex flex-col justify-between shadow-apple-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#FF2D55]/15 text-[#FF2D55]">
                        <HeartPulse className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                        Symptom Index Trajectory
                      </span>
                    </div>
                    <Badge variant={trendInfo.badgeVariant}>
                      <TrendIcon className="h-3 w-3" />
                      {trendInfo.trendBadge}
                    </Badge>
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-bold tracking-tight text-white metric-number">
                      {typeof data.currentSymptomIndex === "number"
                        ? `${data.currentSymptomIndex.toFixed(0)}`
                        : "—"}
                    </span>
                    <span className="text-sm font-medium text-zinc-400">
                      / 100
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-zinc-200">
                    {trendInfo.headline}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                    {trendInfo.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                  <span>
                    Total check-ins: <strong className="text-white">{completedCheckIns}</strong>
                  </span>
                  <span>
                    Last log: <strong className="text-zinc-200">{data.lastCheckInFormatted}</strong>
                  </span>
                </div>
              </div>

              {/* Today's Check-In CTA Card */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between shadow-apple-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                      Today&apos;s Protocol
                    </span>
                    <Badge variant={isCompletedToday ? "success" : "adherence"}>
                      {isCompletedToday ? "Completed" : "Pending"}
                    </Badge>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          isCompletedToday
                            ? "bg-[#30D158]/15 text-[#30D158] border border-[#30D158]/30 shadow-sm shadow-[#30D158]/20"
                            : "bg-[#0A84FF]/15 text-[#5AC8FA] border border-[#0A84FF]/30 shadow-sm shadow-[#0A84FF]/20"
                        }`}
                      >
                        {isCompletedToday ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Clock className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Daily Health Log
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {isCompletedToday
                            ? "Recorded for today"
                            : "Requires 1-2 minutes"}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                      {isCompletedToday
                        ? "Your response has been analyzed and synchronized with your physician's clinical monitoring board."
                        : "Record your symptoms and medication adherence to keep your recovery trend accurate."}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-3">
                  <Button
                    asChild
                    variant={isCompletedToday ? "secondary" : "default"}
                    className={`w-full h-10 text-xs sm:text-sm font-bold gap-2 ${
                      !isCompletedToday
                        ? "bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 shadow-sm shadow-[#0A84FF]/25"
                        : ""
                    }`}
                  >
                    <Link href="/patient/check-in">
                      {isCompletedToday ? "Review Today's Answers" : "Start Today's Check-In"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* ── Key Metrics & Chart Section ── */}
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Symptom Index Chart */}
              <div className="lg:col-span-8">
                <SymptomChart
                  data={data.symptomChartData}
                  title="Symptom Index History"
                  description="Daily symptom index (0–100 scale, higher is better) with 7-day EMA trend smoothing."
                />
              </div>

              {/* History & Quick Metrics Column */}
              <div className="lg:col-span-4 space-y-4">
                {/* Secondary metric: Adherence (Vibrant Apple Blue) */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 shadow-apple-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Treatment Adherence
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0A84FF]/15 text-[#5AC8FA] border border-[#0A84FF]/30">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-white metric-number">
                      {typeof data.currentAdherenceIndex === "number"
                        ? `${data.currentAdherenceIndex.toFixed(0)}%`
                        : "—"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    Calculated adherence to prescribed treatment and medication.
                  </p>
                </div>

                {/* Recent Check-Ins List */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-zinc-400" />
                      <h3 className="text-xs font-semibold text-white uppercase tracking-wide">
                        Recent Logs
                      </h3>
                    </div>
                    <span className="text-[11px] text-zinc-400">Past 7 Days</span>
                  </div>

                  {data.recentCheckIns.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-400">
                      No previous check-in logs recorded.
                    </div>
                  ) : (
                    <div className="mt-2 divide-y divide-white/[0.06]">
                      {data.recentCheckIns.map((ci) => (
                        <div
                          key={ci.id}
                          className="flex items-center justify-between py-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                ci.completed ? "bg-[#30D158]" : "bg-zinc-600"
                              }`}
                            />
                            <span className="font-medium text-zinc-200">
                              {ci.displayDate}
                            </span>
                          </div>

                          <Badge
                            variant={ci.completed ? "success" : "baseline"}
                            className="text-[10px] px-2 py-0.5"
                          >
                            {ci.completed ? "Logged" : "Missed"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </RoleShell>
  );
}

