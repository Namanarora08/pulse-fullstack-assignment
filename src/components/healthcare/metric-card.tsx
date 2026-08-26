import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { TrendBadge } from "@/components/healthcare/trend-badge";

type MetricCardProps = { label: string; value: string; detail: string; trend?: "up" | "down" | "stable"; icon: LucideIcon };

export function MetricCard({ label, value, detail, trend = "stable", icon: Icon }: MetricCardProps) {
  return <Card className="p-5 transition-apple hover:border-[hsl(var(--adherence)/.35)] hover:bg-secondary/40">
    <div className="flex items-start justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-[.08em] text-muted-foreground">{label}</span><span className="flex size-8 items-center justify-center rounded-lg bg-[hsl(var(--adherence)/.12)] text-[hsl(var(--adherence))]"><Icon aria-hidden="true" className="size-4" /></span></div>
    <div className="mt-4 flex items-baseline justify-between gap-3"><p className="metric-number text-2xl font-bold text-foreground">{value}</p><TrendBadge trend={trend} /></div>
    <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
  </Card>;
}
