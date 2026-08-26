import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-tight transition-apple-fast select-none",
  {
    variants: {
      variant: {
        default:
          "bg-white/[0.08] border border-white/[0.10] text-zinc-200",
        secondary:
          "bg-white/[0.05] border border-white/[0.08] text-[#8E8E93]",
        improving:
          "bg-[#34C759]/10 border border-[#34C759]/25 text-[#34C759]",
        recovery:
          "bg-[#34C759]/10 border border-[#34C759]/25 text-[#34C759]",
        stable:
          "bg-white/[0.06] border border-white/[0.12] text-[#8E8E93]",
        deteriorating:
          "bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[#FF3B30]",
        baseline:
          "bg-white/[0.06] border border-white/[0.12] text-[#8E8E93]",
        symptom:
          "bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[#FF3B30]",
        heart:
          "bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[#FF3B30]",
        adherence:
          "bg-[#007AFF]/10 border border-[#007AFF]/25 text-[#007AFF]",
        medication:
          "bg-[#007AFF]/10 border border-[#007AFF]/25 text-[#007AFF]",
        sleep:
          "bg-white/[0.06] border border-white/[0.12] text-zinc-300",
        hydration:
          "bg-[#007AFF]/10 border border-[#007AFF]/25 text-[#007AFF]",
        streak:
          "bg-white/[0.06] border border-white/[0.12] text-zinc-200",
        warning:
          "bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[#FF3B30]",
        danger:
          "bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[#FF3B30]",
        error:
          "bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[#FF3B30]",
        outline:
          "border border-white/[0.12] bg-transparent text-zinc-300",
        ghost:
          "border-transparent bg-transparent text-zinc-400",
        success:
          "bg-[#34C759]/10 border border-[#34C759]/25 text-[#34C759]"
      }
    },
    defaultVariants: { variant: "default" }
  }
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

