"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, BarChart3, Bell, CheckCircle2, HeartPulse, Lock, Stethoscope, Zap } from "lucide-react";
import { RoleSelectionCards, RoleType } from "@/components/auth/role-selection-cards";
import { Button } from "@/components/ui/button";

const features = [
  { icon: HeartPulse, title: "Daily check-ins", desc: "A minute to capture how recovery is really going.", color: "text-[hsl(var(--symptom))]" },
  { icon: Stethoscope, title: "Clinical visibility", desc: "Care teams see meaningful changes between visits.", color: "text-[hsl(var(--adherence))]" },
  { icon: BarChart3, title: "Clear health history", desc: "Trends that make progress easier to understand.", color: "text-[hsl(var(--improving))]" },
  { icon: Bell, title: "Gentle reminders", desc: "Stay consistent with the care plan that supports you.", color: "text-[hsl(var(--adherence))]" },
  { icon: Lock, title: "Private by design", desc: "Your health information stays with your care team.", color: "text-muted-foreground" },
  { icon: Zap, title: "Always current", desc: "The latest signal is available when it matters.", color: "text-[hsl(var(--improving))]" }
];

export default function Home() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<RoleType>();
  const selectRole = (role: RoleType) => { setSelectedRole(role); router.push(`/login?role=${role}`); };

  return <div className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight"><span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Activity className="size-4" /></span>Pulse</Link>
        <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span className="size-1.5 rounded-full bg-[hsl(var(--improving))]" />Post-discharge health monitoring</div>
        <Button asChild variant="outline" size="sm"><Link href="/login">Sign in <ArrowRight data-icon="inline-end" /></Link></Button>
      </div>
    </header>

    <main>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-20 sm:px-8 lg:pb-28 lg:pt-32">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-xl">
            <p className="mb-6 text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground">Post-discharge health monitoring</p>
            <h1 className="text-balance text-5xl font-bold leading-[.98] tracking-[-.06em] sm:text-6xl lg:text-7xl">Stay close to your recovery.</h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground">Pulse turns the days after discharge into a clear, connected health journey — for patients and the people caring for them.</p>
            <div className="mt-9 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/login">Open your portal <ArrowRight data-icon="inline-end" /></Link></Button><Button asChild size="lg" variant="outline"><Link href="/login?role=doctor">For clinicians</Link></Button></div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">{["Encrypted", "Care-team connected", "HIPAA ready"].map((item) => <span key={item} className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-muted-foreground" />{item}</span>)}</div>
          </div>
          <div className="health-surface p-6 sm:p-8"><p className="text-xs font-semibold uppercase tracking-[.16em] text-muted-foreground">Choose your workspace</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">Welcome to Pulse</h2><p className="mt-1 text-sm text-muted-foreground">A focused place for every part of recovery.</p><div className="mt-7"><RoleSelectionCards selectedRole={selectedRole} onSelectRole={selectRole} /></div></div>
        </div>
      </section>

      <section className="border-y border-border"><div className="mx-auto grid max-w-6xl gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, title, desc, color }) => <div key={title} className="bg-background px-5 py-8 sm:px-8"><Icon className={`mb-5 size-5 ${color}`} /><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">{desc}</p></div>)}</div></section>
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28"><div className="grid gap-8 border-b border-border pb-10 sm:grid-cols-3"><div><p className="metric-number text-4xl font-bold">&lt; 60s</p><p className="mt-2 text-sm text-muted-foreground">to complete a daily check-in</p></div><div><p className="metric-number text-4xl font-bold">24/7</p><p className="mt-2 text-sm text-muted-foreground">visibility between appointments</p></div><div><p className="metric-number text-4xl font-bold">1 place</p><p className="mt-2 text-sm text-muted-foreground">for the recovery record</p></div></div><p className="mt-8 text-xs text-muted-foreground">Pulse Healthcare Systems · © 2026</p></section>
    </main>
  </div>;
}
