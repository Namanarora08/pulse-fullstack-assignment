"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  /* Base - Native iOS feel */
  [
    "inline-flex items-center justify-center gap-2",
    "rounded-xl text-sm font-semibold tracking-tight",
    "transition-apple-fast",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
    "disabled:pointer-events-none disabled:opacity-40",
    "active:scale-[0.98]",
    "select-none"
  ].join(" "),
  {
    variants: {
      variant: {
        /* Primary filled button - Apple white/dark */
        default: [
          "bg-white text-black",
          "hover:bg-zinc-200",
          "shadow-apple-sm"
        ].join(" "),

        /* Secondary grounded surface button */
        secondary: [
          "bg-[#242426] text-zinc-100",
          "border border-white/[0.08]",
          "hover:bg-[#2e2e32] hover:border-white/[0.14]"
        ].join(" "),

        /* Ghost */
        ghost: [
          "text-zinc-400",
          "hover:bg-white/[0.06] hover:text-white"
        ].join(" "),

        /* Outline */
        outline: [
          "border border-white/[0.12] bg-transparent text-zinc-200",
          "hover:bg-white/[0.05] hover:border-white/[0.20] hover:text-white"
        ].join(" "),

        /* ── Semantic healthcare variants (clean, zero neon glow) ── */
        recovery: [
          "bg-[#30D158] text-black font-semibold",
          "hover:bg-[#30D158]/90"
        ].join(" "),

        danger: [
          "bg-[#FF453A] text-white font-semibold",
          "hover:bg-[#FF453A]/90"
        ].join(" "),

        adherence: [
          "bg-[#0A84FF] text-white font-semibold",
          "hover:bg-[#0A84FF]/90"
        ].join(" "),

        subtle: [
          "bg-white/[0.06] text-zinc-300",
          "hover:bg-white/[0.10] hover:text-white"
        ].join(" ")
      },
      size: {
        xs: "h-7 px-2.5 text-xs rounded-md",
        sm: "h-8 px-3 text-xs rounded-lg",
        default: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        xl: "h-12 px-6 text-base rounded-xl",
        icon: "h-9 w-9 p-0",
        "icon-sm": "h-7 w-7 p-0 rounded-md"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

