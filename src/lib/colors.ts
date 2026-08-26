/**
 * Pulse Health Semantic Colour System
 * Pure Apple Health Palette:
 * - 70–80% Black, White & Neutrals
 * - Red (#FF3B30): Symptom Index & Deteriorating
 * - Blue (#007AFF): Adherence Index
 * - Green (#34C759): Improving & Positive Trends
 * - Neutral (#8E8E93): Stable & Baseline
 */

import {
  ArrowUpRight,
  Layers,
  AlertTriangle,
  Minus,
  LucideIcon
} from "lucide-react";

export const HEALTH_COLORS = {
  // 1. Symptom Index & Deteriorating — Apple System Red (#FF3B30)
  symptom: {
    primary: "#FF3B30",
    secondary: "#FF453A",
    subtle: "rgba(255, 59, 48, 0.10)",
    border: "rgba(255, 59, 48, 0.25)",
    text: "#FF3B30",
    solidBg: "#FF3B30",
    chartDaily: "#FF6961",
    chartEma: "#FF3B30"
  },

  // 2. Adherence / Treatment — Apple System Blue (#007AFF)
  adherence: {
    primary: "#007AFF",
    secondary: "#0A84FF",
    subtle: "rgba(0, 122, 255, 0.10)",
    border: "rgba(0, 122, 255, 0.25)",
    text: "#007AFF",
    solidBg: "#007AFF",
    chartDaily: "#5AC8FA",
    chartEma: "#007AFF"
  },

  // 3. Improving Trend — Apple System Green (#34C759)
  improving: {
    primary: "#34C759",
    secondary: "#30D158",
    subtle: "rgba(52, 199, 89, 0.10)",
    border: "rgba(52, 199, 89, 0.25)",
    text: "#34C759",
    solidBg: "#34C759"
  },

  // 4. Stable Trend — Strictly Neutral Dark Gray / Slate (#8E8E93)
  stable: {
    primary: "#8E8E93",
    secondary: "#A1A1A6",
    subtle: "rgba(142, 142, 147, 0.10)",
    border: "rgba(142, 142, 147, 0.20)",
    text: "#8E8E93",
    solidBg: "#8E8E93"
  },

  // 5. Deteriorating Trend — Apple System Red (#FF3B30)
  deteriorating: {
    primary: "#FF3B30",
    secondary: "#FF453A",
    subtle: "rgba(255, 59, 48, 0.10)",
    border: "rgba(255, 59, 48, 0.25)",
    text: "#FF3B30",
    solidBg: "#FF3B30"
  },

  // 6. Building Baseline — Neutral Mid Gray (#8E8E93)
  baseline: {
    primary: "#8E8E93",
    secondary: "#A1A1A6",
    subtle: "rgba(142, 142, 147, 0.10)",
    border: "rgba(142, 142, 147, 0.20)",
    text: "#8E8E93",
    solidBg: "#8E8E93"
  },

  // 7. Clinical Errors & System Alerts — Apple System Red (#FF3B30)
  error: {
    primary: "#FF3B30",
    secondary: "#FF453A",
    subtle: "rgba(255, 59, 48, 0.10)",
    border: "rgba(255, 59, 48, 0.25)",
    text: "#FF3B30"
  },

  // 8. Success / Completion — Apple System Green (#34C759)
  success: {
    primary: "#34C759",
    secondary: "#30D158",
    subtle: "rgba(52, 199, 89, 0.10)",
    border: "rgba(52, 199, 89, 0.25)",
    text: "#34C759"
  },

  // 9. Neutral Base Tokens
  neutral: {
    black: "#000000",
    darkCharcoal: "#1C1C1E",
    surfaceCard: "#1C1C1E",
    border: "rgba(255, 255, 255, 0.08)",
    textMuted: "#8E8E93",
    textSecondary: "#A1A1A6",
    textPrimary: "#FFFFFF"
  }
} as const;

export type HealthTrendType =
  | "Improving"
  | "Stable"
  | "Deteriorating"
  | "Building baseline…"
  | string;

export interface HealthTrendInfo {
  label: string;
  variant: "improving" | "stable" | "deteriorating" | "baseline";
  icon: LucideIcon;
  color: string;
  textColor: string;
  badgeClass: string;
  cardBorder: string;
}

/**
 * Returns centralized Apple Health trend metadata
 */
export function getHealthTrendPresentation(trend?: string): HealthTrendInfo {
  switch (trend) {
    case "Improving":
      return {
        label: "Improving",
        variant: "improving",
        icon: ArrowUpRight,
        color: HEALTH_COLORS.improving.primary,
        textColor: HEALTH_COLORS.improving.text,
        badgeClass: "bg-[#34C759]/10 text-[#34C759] border-[#34C759]/25",
        cardBorder: "border-white/[0.08]"
      };
    case "Stable":
      return {
        label: "Stable",
        variant: "stable",
        icon: Minus,
        color: HEALTH_COLORS.stable.primary,
        textColor: HEALTH_COLORS.stable.text,
        badgeClass: "bg-white/[0.06] text-[#8E8E93] border-white/[0.12]",
        cardBorder: "border-white/[0.08]"
      };
    case "Deteriorating":
      return {
        label: "Deteriorating",
        variant: "deteriorating",
        icon: AlertTriangle,
        color: HEALTH_COLORS.deteriorating.primary,
        textColor: HEALTH_COLORS.deteriorating.text,
        badgeClass: "bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/25",
        cardBorder: "border-[#FF3B30]/30 bg-[#FF3B30]/[0.02]"
      };
    case "Building baseline…":
    default:
      return {
        label: "Building baseline…",
        variant: "baseline",
        icon: Layers,
        color: HEALTH_COLORS.baseline.primary,
        textColor: HEALTH_COLORS.baseline.text,
        badgeClass: "bg-white/[0.06] text-[#8E8E93] border-white/[0.12]",
        cardBorder: "border-white/[0.08]"
      };
  }
}
