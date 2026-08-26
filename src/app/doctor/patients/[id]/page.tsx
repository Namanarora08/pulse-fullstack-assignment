"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Layers,
  Minus,
  TrendingUp,
  UserX,
  FileQuestion
} from "lucide-react";

import { AdherenceChart } from "@/components/healthcare/adherence-chart";
import { SymptomChart } from "@/components/healthcare/symptom-chart";
import { RoleShell } from "@/components/layout/role-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { doctorNavItems } from "@/lib/doctor-nav";
import { safeFetchJson } from "@/lib/api-client";
import { HealthTrend } from "@/lib/scoring";

type PatientDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

interface DailyScorePoint {
  date: string;
  label: string;
  symptomIndex?: number | null;
  adherenceIndex?: number | null;
  symptomEMA?: number | null;
  adherenceEMA?: number | null;
  score?: number | null;
  overallScore?: number | null;
  overallEMA?: number | null;
  value?: number | null;
}

interface PatientDetail {
  id: string;
  name: string;
  email: string;
  status: HealthTrend | string;
  trend: HealthTrend | string;
  condition?: string;
  score?: number | null;
  symptomIndex?: number | null;
  adherenceIndex?: number | null;
  symptomEMA?: number | null;
  adherenceEMA?: number | null;
  delta?: number | null;
  completedCheckIns?: number;
  totalCheckIns?: number;
  lastCheckIn?: string | null;
  lastCheckInFormatted?: string;
  checkIns?: Array<{
    id: string;
    date: string;
    completed: boolean;
  }>;
  scores?: DailyScorePoint[];
}

interface FormattedAnswerItem {
  id: string;
  questionId: string;
  scaleValue?: number | null;
  boolValue?: boolean | null;
  numericValue?: number | null;
  skipped: boolean;
  displayValue: string;
  question: {
    id: string;
    prompt: string;
    category: "SYMPTOM" | "ADHERENCE";
    type: "YES_NO" | "SCALE" | "NUMERIC";
    unit?: string | null;
  };
}

interface FormattedCheckInAnswerLog {
  id: string;
  date: string;
  completed: boolean;
  answers: FormattedAnswerItem[];
}

export default function PatientDetailPage({ params }: PatientDetailPageProps) {
  const { id } = use(params);
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [chartData, setChartData] = useState<DailyScorePoint[]>([]);
  const [answersList, setAnswersList] = useState<FormattedCheckInAnswerLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setNotFound(false);
        setError(null);

        const [patRes, chartRes, ansRes] = await Promise.all([
          safeFetchJson<{ data?: PatientDetail }>(`/api/doctor/patients/${id}`),
          safeFetchJson<{ data?: DailyScorePoint[] }>(`/api/doctor/patients/${id}/charts`),
          safeFetchJson<{ data?: FormattedCheckInAnswerLog[] }>(`/api/doctor/patients/${id}/answers`)
        ]);

        if (patRes.status === 404 || !patRes.ok) {
          if (patRes.status === 404) {
            setNotFound(true);
          } else {
            setError(patRes.error || "Failed to load patient record");
          }
          return;
        }

        if (patRes.data?.data) {
          setPatient(patRes.data.data);
        }

        if (chartRes.ok && chartRes.data?.data) {
          setChartData(chartRes.data.data);
        }

        if (ansRes.ok && ansRes.data?.data) {
          setAnswersList(ansRes.data.data);
        }
      } catch (err) {
        console.error("Error loading patient details:", err);
        setError("Network error occurred while fetching patient details");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  if (loading) {
    return (
      <RoleShell
        role="doctor"
        title="Patient Record"
        description="Clinical telemetry and response logs"
        navItems={doctorNavItems}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/doctor/patients" className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Back to Patient List
            </Link>
          </div>
          <Skeleton className="h-28 rounded-2xl bg-white/[0.04]" />
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl bg-white/[0.04]" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-80 rounded-2xl bg-white/[0.04]" />
            <Skeleton className="h-80 rounded-2xl bg-white/[0.04]" />
          </div>
        </div>
      </RoleShell>
    );
  }

  if (notFound) {
    return (
      <RoleShell
        role="doctor"
        title="Patient Record"
        description="Clinical telemetry and response logs"
        navItems={doctorNavItems}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/doctor/patients" className="inline-flex items-center gap-1 font-semibold text-indigo-400 hover:text-indigo-300">
              <ArrowLeft className="h-4 w-4" /> Back to Patient List
            </Link>
          </div>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.10] bg-[#1C1C1E] p-12 text-center shadow-sm">
            <div className="rounded-full bg-white/[0.06] p-4 text-zinc-400">
              <UserX className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">Patient Not Found</h2>
            <p className="mt-1 max-w-md text-xs text-zinc-400">
              No patient record exists for identifier &ldquo;{id}&rdquo;. The record may have been deleted or the link is invalid.
            </p>
            <Link
              href="/doctor/patients"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white text-black px-4 py-2 text-xs font-bold shadow-sm hover:bg-zinc-200"
            >
              <ArrowLeft className="h-4 w-4" /> Return to Patient Roster
            </Link>
          </div>
        </div>
      </RoleShell>
    );
  }

  if (error) {
    return (
      <RoleShell
        role="doctor"
        title="Patient Record"
        description="Clinical telemetry and response logs"
        navItems={doctorNavItems}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/doctor/patients" className="inline-flex items-center gap-1 font-semibold text-indigo-400 hover:text-indigo-300">
              <ArrowLeft className="h-4 w-4" /> Back to Patient List
            </Link>
          </div>
          <div className="rounded-2xl border border-[#FF453A]/30 bg-[#FF453A]/10 p-8 text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-[#FF453A]" />
            <h2 className="mt-3 text-base font-bold text-white">Unable to load patient data</h2>
            <p className="mt-1 text-xs text-zinc-300">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-[#FF453A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#FF453A]/90"
            >
              Try Again
            </button>
          </div>
        </div>
      </RoleShell>
    );
  }

  const trend = patient?.trend || patient?.status || "Building baseline…";

  const getTrendBadge = (statusValue: string) => {
    switch (statusValue) {
      case "Deteriorating":
        return {
          icon: AlertTriangle,
          label: "Deteriorating",
          variant: "deteriorating" as const
        };
      case "Improving":
        return {
          icon: TrendingUp,
          label: "Improving",
          variant: "improving" as const
        };
      case "Stable":
        return {
          icon: Minus,
          label: "Stable",
          variant: "stable" as const
        };
      case "Building baseline…":
      default:
        return {
          icon: Layers,
          label: "Building baseline…",
          variant: "baseline" as const
        };
    }
  };

  const trendBadge = getTrendBadge(trend);
  const TrendIcon = trendBadge.icon;

  return (
    <RoleShell
      role="doctor"
      title="Patient Details"
      description="Clinical details, trajectory charts, and raw daily responses."
      navItems={doctorNavItems}
    >
      <div className="space-y-6">
        {/* Back to List Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/doctor/patients"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Patient List
          </Link>
          <span className="text-[11px] text-zinc-500 font-mono">ID: {patient?.id}</span>
        </div>

        {/* Patient Header Banner */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-6 shadow-apple-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {patient?.name || `Patient ${id}`}
              </h1>
              <Badge variant={trendBadge.variant}>
                <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {trendBadge.label}
              </Badge>
            </div>
            <p className="text-xs text-zinc-400">
              {patient?.email} • <span className="font-semibold text-zinc-200">{patient?.condition || "General Monitoring"}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5">
              <p className="text-[10px] font-semibold uppercase text-zinc-400">Last Check-in</p>
              <p className="font-bold text-white text-xs mt-0.5">
                {patient?.lastCheckInFormatted || "No check-ins yet"}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5">
              <p className="text-[10px] font-semibold uppercase text-zinc-400">7-Day Trajectory Δ</p>
              <p className="font-bold text-white text-xs mt-0.5">
                {typeof patient?.delta === "number" ? `${patient.delta > 0 ? "+" : ""}${patient.delta.toFixed(1)} pts` : "Baseline (<5 days)"}
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Metrics Summary Grid */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 shadow-apple-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Current Symptom Index</span>
              <Activity className="h-4 w-4 text-[#FF2D55]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white metric-number">
              {typeof patient?.symptomIndex === "number" ? `${patient.symptomIndex.toFixed(0)}` : "—"}
              <span className="text-xs font-normal text-zinc-400"> / 100</span>
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              EMA Smoothed: {typeof patient?.symptomEMA === "number" ? `${patient.symptomEMA.toFixed(1)}` : "—"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 shadow-apple-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Current Adherence Index</span>
              <CheckCircle2 className="h-4 w-4 text-[#5AC8FA]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white metric-number">
              {typeof patient?.adherenceIndex === "number" ? `${patient.adherenceIndex.toFixed(0)}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              EMA Smoothed: {typeof patient?.adherenceEMA === "number" ? `${patient.adherenceEMA.toFixed(1)}%` : "—"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 shadow-apple-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Completed Check-ins</span>
              <CalendarCheck className="h-4 w-4 text-[#0A84FF]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white metric-number">
              {patient?.completedCheckIns || 0}
              <span className="text-xs font-normal text-zinc-400"> / {patient?.totalCheckIns || 0} logged</span>
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              {(patient?.completedCheckIns || 0) < 5 ? "Building baseline (< 5 required)" : "Full baseline established"}
            </p>
          </div>
        </section>

        {/* Two Dedicated Charts (Symptom Index & Adherence Index) */}
        <section className="grid gap-6 lg:grid-cols-2">
          <SymptomChart
            data={chartData}
            title="Symptom Index Trajectory"
            description="Daily Symptom Severity Index with 7-day EMA (100 = symptom-free, 0 = severe)"
          />
          <AdherenceChart
            data={chartData}
            title="Adherence Index Trajectory"
            description="Treatment & Medication Adherence Index with EMA (100% = complete adherence)"
          />
        </section>

        {/* Raw Daily Answers Section */}
        <section className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 sm:p-6 shadow-apple-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-white/[0.06]">
            <div>
              <h2 className="text-base font-bold text-white">
                Raw Daily Responses
              </h2>
              <p className="text-xs text-zinc-400">
                Chronological log of patient-submitted responses, clinical values, and skipped items.
              </p>
            </div>
            <span className="text-xs text-zinc-400">
              {answersList.length} check-in entries
            </span>
          </div>

          <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
            {answersList.map((ci) => {
              const checkInDate = new Date(ci.date).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric"
              });

              return (
                <div
                  key={ci.id}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04]"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-white/[0.06] pb-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      <span>{checkInDate}</span>
                    </div>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        ci.completed
                          ? "bg-[#30D158]/10 text-[#30D158] border border-[#30D158]/20"
                          : "bg-white/[0.06] text-zinc-400"
                      }`}
                    >
                      {ci.completed ? "Submitted" : "Empty Check-in"}
                    </span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {ci.answers.map((ans) => {
                      const isSymptom = ans.question.category === "SYMPTOM";

                      return (
                        <div
                          key={ans.id}
                          className="flex flex-col justify-between rounded-lg border border-white/[0.06] bg-[#121214] p-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                                  isSymptom
                                    ? "bg-[#FF6482]/10 text-[#FF758F] border border-[#FF6482]/20"
                                    : "bg-[#0A84FF]/10 text-[#5AC8FA] border border-[#0A84FF]/20"
                                }`}
                              >
                                {ans.question.category}
                              </span>
                              <span className="text-[10px] text-zinc-500 font-mono">
                                {ans.question.type}
                              </span>
                            </div>
                            <p className="text-xs font-medium text-zinc-200 line-clamp-2">
                              {ans.question.prompt}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between border-t border-white/[0.06] pt-1.5">
                            <span className="text-[10px] text-zinc-400">Response:</span>
                            <span
                              className={`text-xs font-bold ${
                                ans.skipped
                                  ? "italic text-zinc-500"
                                  : "text-white"
                              }`}
                            >
                              {ans.displayValue}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {answersList.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.10] p-8 text-center">
                <FileQuestion className="h-8 w-8 text-zinc-500" />
                <p className="mt-2 text-xs font-semibold text-zinc-300">
                  No check-in history yet
                </p>
                <p className="text-[11px] text-zinc-400">
                  Check-in answers will appear here once the patient begins completing daily check-ins.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </RoleShell>
  );
}

