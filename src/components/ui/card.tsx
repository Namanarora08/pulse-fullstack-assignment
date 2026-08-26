import * as React from "react";
import { cn } from "@/lib/utils";

/* ── Grounded Health Card ─────────────────────────────────────────────── */
export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-[#1C1C1E] border border-white/[0.08] text-zinc-100",
        className
      )}
      {...props}
    />
  );
}

export const GlassCard = Card;


/* ── Secondary Subtle Container ────────────────────────────────────────── */
export function SurfaceCard({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl bg-[#121214] border border-white/[0.06] text-zinc-100",
        className
      )}
      {...props}
    />
  );
}

/* ── Sub-components ───────────────────────────────────────────────────── */
export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pb-3 sm:p-6 sm:pb-4", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-base font-semibold leading-snug tracking-tight text-white",
        className
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "mt-1 text-xs leading-relaxed text-zinc-400",
        className
      )}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pt-0 sm:p-6 sm:pt-0", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center border-t border-white/[0.06] p-5 pt-4 sm:p-6 sm:pt-4",
        className
      )}
      {...props}
    />
  );
}

