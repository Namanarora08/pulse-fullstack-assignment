"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Bell, ChevronRight, LogOut, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/auth-context";

export type RoleType = "patient" | "doctor" | "admin";
interface NavItem { href: string; label: string; icon: typeof Activity; badge?: string }
interface RoleShellProps { role: RoleType; title: string; description: string; navItems: NavItem[]; children: React.ReactNode }

export function RoleShell({ role, navItems, children }: RoleShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated, isLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  useEffect(() => { if (!isLoading && !isAuthenticated) router.push("/login"); }, [isAuthenticated, isLoading, router]);
  const name = user?.name || (role === "doctor" ? "Dr. Sarah Jenkins" : role === "admin" ? "Admin Operations" : "Rahul Sharma");
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2);
  const notifications = role === "doctor" ? ["2 new patient check-ins submitted", "High risk alert needs review", "Weekly clinical review generated"] : ["Daily recovery check-in due today", "Your care team uploaded a new report", "Medication reminder at 8 PM"];
  const active = (href: string) => pathname === href || (href !== `/${role}` && pathname.startsWith(href));
  const primaryItems = navItems.slice(0, 4);

  return <div className="min-h-screen bg-background text-foreground">
    {mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden" />}
    <aside aria-label={`${role} navigation`} className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
      <div className="flex h-16 items-center justify-between border-b border-border px-5"><Link href="/" className="flex items-center gap-2 font-semibold" aria-label="Pulse home"><span className="flex size-8 items-center justify-center rounded-lg bg-[hsl(var(--adherence))] text-[hsl(var(--primary-foreground))]"><Activity className="size-4" /></span>Pulse <span className="rounded-md bg-secondary px-2 py-1 text-[10px] font-medium capitalize text-muted-foreground">{role}</span></Link><button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-secondary lg:hidden"><X className="size-5" /></button></div>
      <nav className="flex-1 overflow-y-auto p-3"><p className="px-3 pb-3 pt-4 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">Workspace</p><div className="flex flex-col gap-1">{navItems.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} aria-current={active(item.href) ? "page" : undefined} className={cn("flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-medium transition-apple", active(item.href) ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}><span className="flex items-center gap-3"><Icon aria-hidden="true" className="size-4" />{item.label}</span>{item.badge && <span className="rounded bg-secondary px-1.5 text-[10px] text-muted-foreground">{item.badge}</span>}</Link>})}</div></nav>
      <div className="border-t border-border p-3 safe-bottom"><div className="flex items-center gap-3 rounded-lg bg-secondary/70 p-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-xs font-semibold">{initials}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{name}</p><p className="truncate text-xs text-muted-foreground">{role === "patient" ? "Patient account" : "Clinical team"}</p></div><button aria-label="Sign out" onClick={() => logout()} className="rounded-md p-1.5 text-muted-foreground hover:bg-card hover:text-destructive"><LogOut className="size-4" /></button></div></div>
    </aside>
    <div className="lg:pl-64"><header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6"><div className="flex items-center gap-3"><button aria-label="Open navigation" onClick={() => setMobileOpen(true)} className="rounded-lg border border-border p-2 hover:bg-secondary lg:hidden"><Menu className="size-4" /></button><div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex"><span>Pulse</span><ChevronRight aria-hidden="true" className="size-4" /><span className="font-medium capitalize text-foreground">{role} workspace</span></div><div className="sm:hidden"><p className="text-xs font-semibold capitalize">{role} workspace</p><p className="text-[10px] text-muted-foreground">Recovery monitoring</p></div></div><div className="relative"><button aria-label="Notifications" aria-expanded={notifOpen} onClick={() => setNotifOpen((value) => !value)} className="relative rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"><Bell className="size-4" /><span aria-hidden="true" className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[hsl(var(--symptom))]" /></button>{notifOpen && <div role="dialog" aria-label="Notifications" className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-2 shadow-lg"><p className="border-b border-border px-3 py-2 text-sm font-semibold">Notifications</p>{notifications.map((message) => <p key={message} className="rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-secondary">{message}</p>)}</div>}</div></header><main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main></div>
    <nav aria-label="Mobile navigation" className="safe-bottom fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-2xl border border-border bg-card/95 p-2 shadow-lg backdrop-blur lg:hidden">{primaryItems.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined} className={cn("flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px]", active(item.href) ? "bg-foreground text-background" : "text-muted-foreground")}><Icon aria-hidden="true" className="size-4" />{item.label}</Link>})}</nav>
  </div>;
}
