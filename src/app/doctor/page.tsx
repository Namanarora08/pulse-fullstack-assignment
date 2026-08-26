"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Activity,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Clock,
  HeartPulse,
  Minus,
  Layers,
  ShieldCheck
} from "lucide-react";

import { RoleShell } from "@/components/layout/role-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
      title="Clinical Overview"
      description="Real-time monitoring panel displaying trajectory scores and priority cases."
      navItems={doctorNavItems}
    >
      <div className="space-y-6">
        {/* Header summary */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-zinc-400">
              CLINICAL TRIAGE & RECOVERY MONITORING
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-0.5">
              Doctor Panel
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Active Cardiology &amp; Post-Surgical Recovery Monitoring Board
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#1C1C1E] px-3.5 py-2 self-start sm:self-auto">
            <Activity className="h-4 w-4 text-[#0A84FF] shrink-0" />
            <div className="text-left">
              <p className="text-xs font-bold text-white leading-none">
                7-Day EMA Engine Active
              </p>
              <p className="text-[10px] text-zinc-400 mt-0.5">
                α = 0.25 · Threshold δ = ±5 pts
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Active Patients */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Active Patients
              </span>
              <Users className="h-4 w-4 text-zinc-400" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-bold text-white metric-number">
              {loading ? "..." : patients.length}
            </p>
            <p className="mt-1 text-xs text-zinc-400">Enrolled in daily monitoring</p>
          </div>

          {/* Deteriorating / Alerts (Warm Warning Amber) */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Priority Alerts
              </span>
              <AlertTriangle className={`h-4 w-4 ${deterioratingCount > 0 ? "text-[#FF9F0A]" : "text-zinc-500"}`} />
            </div>
            <p className={`mt-3 text-2xl sm:text-3xl font-bold metric-number ${deterioratingCount > 0 ? "text-[#FF9F0A]" : "text-white"}`}>
              {loading ? "..." : deterioratingCount}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              {deterioratingCount > 0 ? "Requires priority clinical review" : "No critical drops detected"}
            </p>
          </div>

          {/* Panel Adherence (Calm Blue) */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Panel Adherence
              </span>
              <ShieldCheck className="h-4 w-4 text-[#5AC8FA]" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-bold text-white metric-number">
              {loading ? "..." : `${avgAdherence}%`}
            </p>
            <p className="mt-1 text-xs text-zinc-400">Treatment &amp; check-in rate</p>
          </div>

          {/* Algorithm status */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Scoring Engine
              </span>
              <Activity className="h-4 w-4 text-[#0A84FF]" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-bold text-white">7-Day EMA</p>
            <p className="mt-1 text-xs text-zinc-400">Baseline window N ≥ 5</p>
          </div>
        </div>

        {/* Priority Patient Roster (Worst-First) */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6482]/10 border border-[#FF6482]/20 text-[#FF758F]">
                <HeartPulse className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Patient Panel (Worst-First Triage)
                </h2>
                <p className="text-xs text-zinc-400">
                  Sorted dynamically by calculated recovery trajectory
                </p>
              </div>
            </div>
            <Link
              href="/doctor/patients"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A84FF] hover:text-[#5AC8FA]"
            >
              Full Roster <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl bg-white/[0.04]" />
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {patients.map((patient) => {
                const badge = getTrendBadge(patient.trend || patient.status);
                const TrendIcon = badge.icon;
                const isDeteriorating = (patient.trend || patient.status) === "Deteriorating";

                return (
                  <Link
                    key={patient.id}
                    href={`/doctor/patients/${patient.id}`}
                    className={`flex items-center justify-between rounded-xl border p-3.5 transition-all hover:bg-white/[0.04] ${
                      isDeteriorating
                        ? "border-[#FF9F0A]/30 bg-[#FF9F0A]/[0.05]"
                        : "border-white/[0.06] bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold ${
                          isDeteriorating
                            ? "bg-[#FF9F0A]/20 text-[#FF9F0A] border border-[#FF9F0A]/30"
                            : "bg-white/[0.06] text-zinc-300 border border-white/[0.08]"
                        }`}
                      >
                        {patient.name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">
                          {patient.name}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {patient.condition || "General Monitoring"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="hidden sm:block text-right">
                        <p className="text-[10px] font-semibold uppercase text-zinc-400">Symptom Index</p>
                        <p className="text-xs font-bold text-white metric-number">
                          {typeof patient.symptomIndex === "number" ? `${patient.symptomIndex.toFixed(0)} / 100` : "—"}
                        </p>
                      </div>

                      <Badge variant={badge.variant}>
                        <TrendIcon className="h-3 w-3" />
                        {badge.label}
                      </Badge>

                      <span className="hidden md:flex items-center gap-1 text-[11px] text-zinc-400">
                        <Clock className="h-3 w-3" />
                        {patient.lastCheckInFormatted || "No check-ins"}
                      </span>

                      <ArrowRight className="h-4 w-4 text-zinc-500" />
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

