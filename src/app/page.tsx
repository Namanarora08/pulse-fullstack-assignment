"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, BarChart3, Bell, CheckCircle2, HeartPulse, Lock, ShieldCheck, Stethoscope, UserRound, Zap } from "lucide-react";
import { RoleSelectionCards, RoleType } from "@/components/auth/role-selection-cards";
import { Button } from "@/components/ui/button";

const features = [
  { icon: HeartPulse, title: "Notice the change", desc: "Daily signals make recovery easier to see between appointments.", color: "text-[hsl(var(--symptom))]" },
  { icon: Stethoscope, title: "Stay connected", desc: "Give your care team meaningful context, not another noisy inbox.", color: "text-[hsl(var(--adherence))]" },
  { icon: BarChart3, title: "Understand your trend", desc: "A calm, readable history turns small updates into confidence.", color: "text-[hsl(var(--improving))]" },
  { icon: Bell, title: "Keep your rhythm", desc: "Gentle reminders help the care plan fit into real life.", color: "text-[hsl(var(--oxygen))]" },
  { icon: Lock, title: "Private by design", desc: "Health information stays focused on you and your care team.", color: "text-muted-foreground" },
  { icon: Zap, title: "Ready when it matters", desc: "The latest recovery signal is available without digging.", color: "text-[hsl(var(--adherence))]" }
];

export default function Home() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<RoleType>();
  const selectRole = (role: RoleType) => { setSelectedRole(role); router.push(`/login?role=${role}`); };

  return <div className="min-h-screen overflow-hidden bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight" aria-label="Pulse home"><span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Activity className="size-4" /></span>Pulse</Link>
        <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span className="size-1.5 rounded-full bg-[hsl(var(--improving))]" />Post-discharge health monitoring</div>
        <Button asChild variant="outline" size="sm"><Link href="/login">Sign in <ArrowRight data-icon="inline-end" /></Link></Button>
      </div>
    </header>

    <main>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 lg:pb-28 lg:pt-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--adherence)/.28)] bg-[hsl(var(--adherence)/.1)] px-3 py-1.5 text-xs font-semibold text-[hsl(var(--adherence))]"><span className="size-1.5 rounded-full bg-[hsl(var(--improving))]" />Recovery, with your care team</div>
            <h1 className="text-balance text-5xl font-bold leading-[.98] tracking-[-.06em] sm:text-6xl lg:text-7xl">A clearer path<br />back to <span className="text-[hsl(var(--adherence))]">well.</span></h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground">Pulse turns the days after discharge into a calm, connected health journey — for patients, clinicians, and the teams supporting them.</p>
            <div className="mt-9 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/login">Open your portal <ArrowRight data-icon="inline-end" /></Link></Button><Button asChild size="lg" variant="outline"><Link href="/login?role=doctor">For clinicians <Stethoscope data-icon="inline-end" /></Link></Button></div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">{["Private workspace", "Care-team connected", "Built for recovery"].map((item) => <span key={item} className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-[hsl(var(--improving))]" />{item}</span>)}</div>
          </div>
          <div className="relative">
            <div className="absolute -inset-8 rounded-full bg-[hsl(var(--adherence)/.08)] blur-3xl" />
            <div className="health-surface relative overflow-hidden border-[hsl(var(--adherence)/.28)] bg-card/95 p-6 shadow-2xl shadow-[hsl(var(--adherence)/.1)] sm:p-8"><div className="relative"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-[.16em] text-muted-foreground">Your recovery workspace</p><span className="flex size-8 items-center justify-center rounded-full bg-[hsl(var(--improving)/.14)] text-[hsl(var(--improving))]"><ShieldCheck className="size-4" /></span></div><h2 className="mt-4 text-2xl font-semibold tracking-tight">Start where you are.</h2><p className="mt-1 text-sm text-muted-foreground">Choose the view that fits your role.</p><div className="mt-7"><RoleSelectionCards selectedRole={selectedRole} onSelectRole={selectRole} /></div><div className="mt-6 grid grid-cols-3 gap-2 border-t border-border pt-5 text-center"><div><UserRound className="mx-auto size-4 text-[hsl(var(--adherence))]" /><p className="mt-2 text-[10px] text-muted-foreground">Patient</p></div><div><Stethoscope className="mx-auto size-4 text-[hsl(var(--symptom))]" /><p className="mt-2 text-[10px] text-muted-foreground">Clinician</p></div><div><BarChart3 className="mx-auto size-4 text-[hsl(var(--improving))]" /><p className="mt-2 text-[10px] text-muted-foreground">Operations</p></div></div></div></div>
          </div>
        </div>
      </section>

      <section className="border-y border-border"><div className="mx-auto grid max-w-6xl gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, title, desc, color }) => <div key={title} className="bg-background px-5 py-8 sm:px-8"><Icon aria-hidden="true" className={`mb-5 size-5 ${color}`} /><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">{desc}</p></div>)}</div></section>
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28"><div className="grid gap-8 border-b border-border pb-10 sm:grid-cols-3"><div><p className="metric-number text-4xl font-bold text-[hsl(var(--adherence))]">&lt; 60s</p><p className="mt-2 text-sm text-muted-foreground">to complete a daily check-in</p></div><div><p className="metric-number text-4xl font-bold text-[hsl(var(--improving))]">24/7</p><p className="mt-2 text-sm text-muted-foreground">visibility between appointments</p></div><div><p className="metric-number text-4xl font-bold text-[hsl(var(--symptom))]">1 place</p><p className="mt-2 text-sm text-muted-foreground">for the recovery record</p></div></div><p className="mt-8 text-xs text-muted-foreground">Pulse Healthcare Systems · © 2026</p></section>
    </main>
  </div>;
}
