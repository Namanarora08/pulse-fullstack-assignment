"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutDashboard,
  UsersRound
} from "lucide-react";

import { cn } from "@/lib/utils";

const sidebarItems = [
  { href: "/doctor", label: "Dashboard", icon: LayoutDashboard },
  { href: "/doctor/patients", label: "Patients", icon: UsersRound }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-white lg:flex lg:flex-col dark:bg-slate-900 dark:border-slate-800">
      <div className="flex h-16 items-center gap-2.5 border-b px-6 dark:border-slate-800">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20">
          <Activity className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">Pulse Clinical</span>
          <p className="text-[10px] font-medium text-slate-500">Provider Portal</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 p-4">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/doctor"
              ? pathname === "/doctor"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-10 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-all",
                active
                  ? "bg-blue-50 text-blue-600 shadow-sm dark:bg-blue-950/50 dark:text-blue-400"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4 dark:border-slate-800">
        <div className="rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
          <p className="text-xs font-bold text-slate-900 dark:text-white">Dr. Sarah Jenkins</p>
          <p className="text-[11px] text-slate-500">Cardiology & Monitoring</p>
        </div>
      </div>
    </aside>
  );
}
