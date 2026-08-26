"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  Activity,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Clock,
  HeartPulse,
  Sparkles,
  Minus,
  Layers
} from "lucide-react";

import { RoleShell } from "@/components/layout/role-shell";
import { doctorNavItems } from "@/lib/doctor-nav";
import { safeFetchJson } from "@/lib/api-client";
import { HealthTrend } from "@/lib/scoring";

interface PatientSummary {
  id: string;
  name: string;
  email: string;
  status: HealthTrend | string;
  trend: HealthTrend | string;
  condition?: string;
  score?: number | null;
  symptomIndex?: number | null;
  adherenceIndex?: number | null;
  delta?: number | null;
  completedCheckIns?: number;
  lastCheckIn?: string | null;
  lastCheckInFormatted?: string;
}

export default function DoctorOverviewPage() {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      try {
        setLoading(true);
        const res = await safeFetchJson<{ data?: PatientSummary[] }>("/api/doctor/patients");
        if (res.ok && res.data) {
          setPatients(res.data.data || []);
        }
      } catch (err) {
        console.error("Error loading doctor overview:", err);
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  const deterioratingCount = patients.filter(
    (p) => (p.trend || p.status) === "Deteriorating"
  ).length;

  const validAdherenceScores = patients
    .map((p) => p.adherenceIndex)
    .filter((score): score is number => typeof score === "number");

  const avgAdherence =
    validAdherenceScores.length > 0
      ? (
          validAdherenceScores.reduce((sum, val) => sum + val, 0) /
          validAdherenceScores.length
        ).toFixed(1)
      : "—";

  const getTrendBadgeProps = (trend?: string) => {
    switch (trend) {
      case "Deteriorating":
        return {
          icon: AlertTriangle,
          label: "Deteriorating",
          badgeClass: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300"
        };
      case "Improving":
        return {
          icon: TrendingUp,
          label: "Improving",
          badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300"
        };
      case "Stable":
        return {
          icon: Minus,
          label: "Stable",
          badgeClass: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/80 dark:text-blue-300"
        };
      case "Building baseline…":
      default:
        return {
          icon: Layers,
          label: "Building baseline…",
          badgeClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300"
        };
    }
  };

  return (
    <RoleShell
      role="doctor"
      title="Clinical Overview"
      description="Real-time monitoring panel displaying trajectory scores and priority cases."
      navItems={doctorNavItems}
    >
      <div className="space-y-6">
        {/* Hero Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cardiology & Post-Surgical Panel</span>
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Welcome, Dr. Sarah Jenkins
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-slate-500">
                Review automated 7-day EMA recovery trends, inspect raw patient answers, and triage priority cases with worst-first sorting.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Clinical Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Active Patients</p>
              <div className="rounded-xl bg-blue-50 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">
              {loading ? "..." : patients.length}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Enrolled in daily monitoring</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Deteriorating / Alerts</p>
              <div className={`rounded-xl p-2 ${deterioratingCount > 0 ? "bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400" : "bg-slate-100 text-slate-500"}`}>
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <p className={`mt-3 text-2xl font-black ${deterioratingCount > 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white"}`}>
              {loading ? "..." : deterioratingCount}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {deterioratingCount > 0 ? "Requires priority clinical review" : "No active critical drops"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Avg Panel Adherence</p>
              <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">
              {loading ? "..." : `${avgAdherence}%`}
            </p>
            <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">Treatment compliance</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Scoring Engine</p>
              <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <Activity className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">7-Day EMA</p>
            <p className="mt-1 text-[11px] text-slate-500">α = 0.25, Baseline N ≥ 5</p>
          </div>
        </div>

        {/* Priority Patient Roster (Worst-First) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-rose-50 p-2 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                <HeartPulse className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Patient Panel (Worst-First Priority)
                </h3>
                <p className="text-xs text-slate-500">
                  Sorted dynamically by calculated health trajectory
                </p>
              </div>
            </div>
            <Link
              href="/doctor/patients"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Full Roster <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {patients.map((patient) => {
                const trendProps = getTrendBadgeProps(patient.trend || patient.status);
                const TrendIcon = trendProps.icon;
                const isDeteriorating = (patient.trend || patient.status) === "Deteriorating";

                return (
                  <Link
                    key={patient.id}
                    href={`/doctor/patients/${patient.id}`}
                    className={`flex items-center justify-between rounded-xl border p-3.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                      isDeteriorating
                        ? "border-rose-200 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20"
                        : "border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold ${
                          isDeteriorating
                            ? "bg-rose-600 text-white shadow-sm"
                            : "bg-slate-800 text-white dark:bg-slate-700"
                        }`}
                      >
                        {patient.name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {patient.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {patient.condition || "General Monitoring"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="hidden sm:block text-right">
                        <p className="text-[11px] font-medium text-slate-500">Symptom Index</p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {typeof patient.symptomIndex === "number" ? `${patient.symptomIndex.toFixed(0)} / 100` : "—"}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${trendProps.badgeClass}`}
                      >
                        <TrendIcon className="h-3 w-3" />
                        <span>{trendProps.label}</span>
                      </span>

                      <span className="hidden md:flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {patient.lastCheckInFormatted || "No check-ins"}
                      </span>

                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </RoleShell>
  );
}
