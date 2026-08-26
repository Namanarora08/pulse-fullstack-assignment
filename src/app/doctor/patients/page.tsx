"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Search,
  Clock,
  AlertTriangle,
  TrendingUp,
  Minus,
  Layers,
  Activity,
  CheckCircle2,
  Calendar
} from "lucide-react";

import { RoleShell } from "@/components/layout/role-shell";
import { doctorNavItems } from "@/lib/doctor-nav";
import { safeFetchJson } from "@/lib/api-client";
import { HealthTrend } from "@/lib/scoring";

interface PatientRow {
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
  totalCheckIns?: number;
  lastCheckIn?: string | null;
  lastCheckInFormatted?: string;
  checkIns?: Array<{ completed: boolean; date: string }>;
}

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPatients() {
      try {
        setLoading(true);
        setError(null);
        const url = searchQuery
          ? `/api/doctor/patients?q=${encodeURIComponent(searchQuery)}`
          : "/api/doctor/patients";
        const res = await safeFetchJson<{ data?: PatientRow[] }>(url);
        if (res.ok && res.data) {
          setPatients(res.data.data || []);
        } else {
          setError(res.error || "Failed to load patient roster");
        }
      } catch (err) {
        console.error("Error loading patient list:", err);
        setError("Network error while loading patients");
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(loadPatients, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getTrendBadgeProps = (trend?: string) => {
    switch (trend) {
      case "Deteriorating":
        return {
          icon: AlertTriangle,
          label: "Deteriorating",
          badgeClass:
            "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800",
          dotClass: "bg-rose-500",
          cardBorder: "border-rose-200 hover:border-rose-300 dark:border-rose-950 dark:hover:border-rose-800"
        };
      case "Improving":
        return {
          icon: TrendingUp,
          label: "Improving",
          badgeClass:
            "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800",
          dotClass: "bg-emerald-500",
          cardBorder: "border-slate-200 hover:border-emerald-300 dark:border-slate-800 dark:hover:border-emerald-900"
        };
      case "Stable":
        return {
          icon: Minus,
          label: "Stable",
          badgeClass:
            "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800",
          dotClass: "bg-blue-500",
          cardBorder: "border-slate-200 hover:border-blue-300 dark:border-slate-800 dark:hover:border-blue-900"
        };
      case "Building baseline…":
      default:
        return {
          icon: Layers,
          label: "Building baseline…",
          badgeClass:
            "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
          dotClass: "bg-slate-400",
          cardBorder: "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
        };
    }
  };

  return (
    <RoleShell
      role="doctor"
      title="Patient Roster"
      description="Clinical monitoring sorted worst-first based on real-time trajectory scoring."
      navItems={doctorNavItems}
    >
      <div className="space-y-6">
        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              placeholder="Filter patients by name, email, or condition..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm font-medium text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
            <span>Sorting:</span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Worst-First (Clinical Priority)
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            <p className="font-semibold">{error}</p>
            <p className="text-xs mt-1">Please refresh or check your database connection.</p>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/60 p-5 dark:border-slate-800 dark:bg-slate-800/40"
              />
            ))}
          </div>
        ) : patients.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {patients.map((patient, idx) => {
              const trendProps = getTrendBadgeProps(patient.trend || patient.status);
              const TrendIcon = trendProps.icon;
              const isDeteriorating = (patient.trend || patient.status) === "Deteriorating";

              return (
                <motion.div
                  key={patient.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all hover:shadow-md dark:bg-slate-900 ${trendProps.cardBorder} ${
                    isDeteriorating ? "ring-1 ring-rose-300 dark:ring-rose-900/60" : ""
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold shadow-sm ${
                            isDeteriorating
                              ? "bg-rose-600 text-white shadow-rose-500/20"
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
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {patient.name}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {patient.condition || "General Monitoring"}
                          </p>
                        </div>
                      </div>

                      {/* Explicit Text Trend Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${trendProps.badgeClass}`}
                      >
                        <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{trendProps.label}</span>
                      </span>
                    </div>

                    {/* Metrics Overview */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                          <Activity className="h-3.5 w-3.5 text-rose-500" />
                          <span>Symptom Index</span>
                        </div>
                        <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                          {typeof patient.symptomIndex === "number"
                            ? `${patient.symptomIndex.toFixed(0)}`
                            : "—"}
                          <span className="text-xs font-normal text-slate-400"> / 100</span>
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          <span>Adherence</span>
                        </div>
                        <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                          {typeof patient.adherenceIndex === "number"
                            ? `${patient.adherenceIndex.toFixed(0)}%`
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {/* Last Check-In Date */}
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>Last check-in:</span>
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {patient.lastCheckInFormatted || (patient.lastCheckIn ? new Date(patient.lastCheckIn).toLocaleDateString() : "No check-ins yet")}
                      </span>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="mt-4 pt-2">
                    <Link
                      href={`/doctor/patients/${patient.id}`}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                        isDeteriorating
                          ? "bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700"
                          : "bg-slate-900 text-white shadow-sm hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600"
                      }`}
                    >
                      <span>View Clinical Chart</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Calendar className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-base font-bold text-slate-900 dark:text-white">
              No patients found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              No patients match your search term &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
        )}
      </div>
    </RoleShell>
  );
}
