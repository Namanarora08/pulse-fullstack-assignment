"use client";

import { motion } from "framer-motion";
import { ArrowRight, HeartPulse, Shield, Stethoscope } from "lucide-react";

export type RoleType = "patient" | "doctor" | "admin";

const rolesData = [
  { role: "patient" as RoleType, title: "Patient", subtitle: "Recovery Portal", description: "Daily check-ins, medication tracking, and recovery insights.", icon: HeartPulse, accent: "hsl(var(--symptom))" },
  { role: "doctor" as RoleType, title: "Doctor", subtitle: "Clinical Workspace", description: "Monitor patients, review submissions, and manage care plans.", icon: Stethoscope, accent: "hsl(var(--adherence))" },
  { role: "admin" as RoleType, title: "Admin", subtitle: "System Console", description: "Governance, rosters, and system-wide analytics.", icon: Shield, accent: "hsl(var(--stable))" }
];

export function RoleSelectionCards({ selectedRole, onSelectRole }: { selectedRole?: RoleType; onSelectRole: (role: RoleType) => void }) {
  return <div className="flex flex-col gap-2.5">
    {rolesData.map((item, i) => {
      const Icon = item.icon;
      const selected = selectedRole === item.role;
      return <motion.button key={item.role} type="button" onClick={() => onSelectRole(item.role)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }} whileTap={{ scale: .985 }} className={`relative flex min-h-20 w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-apple ${selected ? "border-border bg-secondary" : "border-border/70 bg-background hover:bg-secondary/60"}`}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card" style={{ color: selected ? item.accent : "hsl(var(--muted-foreground))" }}><Icon className="size-5" /></span>
        <span className="min-w-0 flex-1"><span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"><span className="text-sm font-semibold">{item.title}</span><span className="text-xs text-muted-foreground">{item.subtitle}</span></span><span className="mt-1 block truncate text-xs text-muted-foreground">{item.description}</span></span>
        <ArrowRight className={`size-4 shrink-0 transition-opacity ${selected ? "opacity-100" : "opacity-0"}`} style={{ color: item.accent }} />
      </motion.button>;
    })}
  </div>;
}
