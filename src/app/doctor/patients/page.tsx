"use client";

import { useEffect, useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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

  const getTrendBadge = (trend?: string) => {
    switch (trend) {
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
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by name, email, or diagnosis..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#1C1C1E] pl-10 pr-4 text-xs font-medium text-white shadow-sm outline-none placeholder:text-zinc-500 focus:border-indigo-500/50"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400 px-1">
            <span>Sort:</span>
            <span className="rounded-md border border-white/[0.08] bg-[#1C1C1E] px-2.5 py-1 text-xs font-semibold text-zinc-200">
              Worst-First (Clinical Priority)
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-semibold text-rose-200">
            <p className="font-semibold">{error}</p>
            <p className="text-[11px] mt-1 text-rose-300/80">Please refresh or check your clinical connection.</p>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton
                key={i}
                className="h-52 rounded-2xl bg-white/[0.04]"
              />
            ))}
          </div>
        ) : patients.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {patients.map((patient) => {
              const badge = getTrendBadge(patient.trend || patient.status);
              const TrendIcon = badge.icon;
              const isDeteriorating = (patient.trend || patient.status) === "Deteriorating";

              return (
                <div
                  key={patient.id}
                  className={`group relative flex flex-col justify-between rounded-2xl border bg-[#1C1C1E] p-5 shadow-apple-sm transition-all hover:border-white/[0.14] ${
                    isDeteriorating
                      ? "border-rose-500/30 bg-rose-500/[0.03]"
                      : "border-white/[0.08]"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold ${
                            isDeteriorating
                              ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                              : "bg-white/[0.06] text-zinc-200 border border-white/[0.08]"
                          }`}
                        >
                          {patient.name
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                            {patient.name}
                          </h3>
                          <p className="text-xs text-zinc-400">
                            {patient.condition || "General Monitoring"}
                          </p>
                        </div>
                      </div>

                      {/* Explicit Text Trend Badge */}
                      <Badge variant={badge.variant}>
                        <TrendIcon className="h-3 w-3" aria-hidden="true" />
                        {badge.label}
                      </Badge>
                    </div>

                    {/* Metrics Overview */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-zinc-400">
                          <Activity className="h-3.5 w-3.5 text-[#FF2D55]" />
                          <span>Symptom Index</span>
                        </div>
                        <p className="mt-1 text-base font-bold text-white metric-number">
                          {typeof patient.symptomIndex === "number"
                            ? `${patient.symptomIndex.toFixed(0)}`
                            : "—"}
                          <span className="text-xs font-normal text-zinc-400"> / 100</span>
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-zinc-400">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#5AC8FA]" />
                          <span>Adherence</span>
                        </div>
                        <p className="mt-1 text-base font-bold text-white metric-number">
                          {typeof patient.adherenceIndex === "number"
                            ? `${patient.adherenceIndex.toFixed(0)}%`
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {/* Last Check-In Date */}
                    <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-white/[0.06]">
                      <span className="flex items-center gap-1 text-[11px]">
                        <Clock className="h-3.5 w-3.5 text-zinc-500" />
                        <span>Last log:</span>
                      </span>
                      <span className="font-semibold text-zinc-200 text-xs">
                        {patient.lastCheckInFormatted || (patient.lastCheckIn ? new Date(patient.lastCheckIn).toLocaleDateString() : "No check-ins")}
                      </span>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="mt-4 pt-2">
                    <Link
                      href={`/doctor/patients/${patient.id}`}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition-all ${
                        isDeteriorating
                          ? "bg-[#FF9F0A]/15 text-[#FF9F0A] border border-[#FF9F0A]/25 hover:bg-[#FF9F0A]/25"
                          : "bg-white/[0.08] text-white hover:bg-white/[0.14] border border-white/[0.08]"
                      }`}
                    >
                      <span>View Clinical Chart</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/[0.10] bg-[#1C1C1E] p-12 text-center shadow-sm">
            <Calendar className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-3 text-sm font-bold text-white">
              No patients found
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              No patients match your search query &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
        )}
      </div>
    </RoleShell>
  );
}

