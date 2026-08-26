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
import { PageContainer } from "@/components/layout/page-container";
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
      <PageContainer className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/doctor/patients" className="inline-flex items-center gap-1 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Back to Patient List
          </Link>
        </div>
        <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800" />
        </div>
      </PageContainer>
    );
  }

  if (notFound) {
    return (
      <PageContainer className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/doctor/patients" className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Patient List
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-800">
            <UserX className="h-8 w-8 text-slate-500" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Patient Not Found</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            No patient record exists for identifier &ldquo;{id}&rdquo;. The patient may have been deleted or the link is invalid.
          </p>
          <Link
            href="/doctor/patients"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4" /> Return to Patient Roster
          </Link>
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/doctor/patients" className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Patient List
          </Link>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900 dark:bg-rose-950/40">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-600" />
          <h2 className="mt-3 text-lg font-bold text-rose-900 dark:text-rose-200">Unable to load patient data</h2>
          <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
          >
            Try Again
          </button>
        </div>
      </PageContainer>
    );
  }

  const trend = patient?.trend || patient?.status || "Building baseline…";

  const getTrendBadge = (statusValue: string) => {
    switch (statusValue) {
      case "Deteriorating":
        return {
          icon: AlertTriangle,
          label: "Deteriorating",
          badgeClass: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800"
        };
      case "Improving":
        return {
          icon: TrendingUp,
          label: "Improving",
          badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800"
        };
      case "Stable":
        return {
          icon: Minus,
          label: "Stable",
          badgeClass: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800"
        };
      case "Building baseline…":
      default:
        return {
          icon: Layers,
          label: "Building baseline…",
          badgeClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
        };
    }
  };

  const trendInfo = getTrendBadge(trend);
  const TrendIcon = trendInfo.icon;

  return (
    <PageContainer className="space-y-6">
      {/* Back to List Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/doctor/patients"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Patient List
        </Link>
        <span className="text-xs text-slate-400">ID: {patient?.id}</span>
      </div>

      {/* Patient Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {patient?.name || `Patient ${id}`}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${trendInfo.badgeClass}`}
            >
              <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{trendInfo.label}</span>
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {patient?.email} • <span className="font-semibold text-slate-700 dark:text-slate-300">{patient?.condition || "General Monitoring"}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="text-[11px] text-slate-500">Last Check-in</p>
            <p className="font-bold text-slate-900 dark:text-white">
              {patient?.lastCheckInFormatted || "No check-ins yet"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="text-[11px] text-slate-500">7-Day Trajectory Δ</p>
            <p className="font-bold text-slate-900 dark:text-white">
              {typeof patient?.delta === "number" ? `${patient.delta > 0 ? "+" : ""}${patient.delta.toFixed(1)} pts` : "Baseline (<5 days)"}
            </p>
          </div>
        </div>
      </div>

      {/* Clinical Metrics Summary Grid */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Current Symptom Index</span>
            <div className="rounded-lg bg-rose-50 p-2 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {typeof patient?.symptomIndex === "number" ? `${patient.symptomIndex.toFixed(0)}` : "—"}
            <span className="text-xs font-normal text-slate-400"> / 100</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            EMA Smoothed: {typeof patient?.symptomEMA === "number" ? `${patient.symptomEMA.toFixed(1)}` : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Current Adherence Index</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {typeof patient?.adherenceIndex === "number" ? `${patient.adherenceIndex.toFixed(0)}%` : "—"}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            EMA Smoothed: {typeof patient?.adherenceEMA === "number" ? `${patient.adherenceEMA.toFixed(1)}%` : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Completed Check-ins</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {patient?.completedCheckIns || 0}
            <span className="text-xs font-normal text-slate-400"> / {patient?.totalCheckIns || 0} logged</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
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
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Raw Daily Responses
            </h2>
            <p className="text-xs text-slate-500">
              Comprehensive chronological log of patient-submitted answers, values, and question-level skips.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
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
                className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800/60"
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-200/60 pb-2 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    <span>{checkInDate}</span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      ci.completed
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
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
                        className="flex flex-col justify-between rounded-lg border border-slate-200/50 bg-white p-2.5 shadow-2xs dark:border-slate-700/60 dark:bg-slate-900/60"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${
                                isSymptom
                                  ? "bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300"
                                  : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300"
                              }`}
                            >
                              {ans.question.category}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {ans.question.type}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-800 line-clamp-2 dark:text-slate-200">
                            {ans.question.prompt}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5 dark:border-slate-800">
                          <span className="text-[10px] text-slate-400">Response:</span>
                          <span
                            className={`text-xs font-bold ${
                              ans.skipped
                                ? "italic text-slate-400"
                                : "text-slate-900 dark:text-white"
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
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <FileQuestion className="h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                No check-in history yet
              </p>
              <p className="text-xs text-slate-500">
                Check-in answers will appear here once the patient begins completing daily check-ins.
              </p>
            </div>
          )}
        </div>
      </section>
    </PageContainer>
  );
}
