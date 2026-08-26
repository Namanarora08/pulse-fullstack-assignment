"use client";

import { useState } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform
} from "framer-motion";
import {
  Check,
  X,
  Trophy,
  Flame,
  ArrowRight,
  ArrowLeft,
  Smile,
  Meh,
  Frown,
  AlertOctagon,
  Minus,
  Plus,
  SkipForward
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HEALTH_COLORS } from "@/lib/colors";

export interface QuestionItem {
  id: string;
  prompt?: string;
  text?: string;
  type: "YES_NO" | "SCALE" | "NUMERIC";
  category: "SYMPTOM" | "ADHERENCE";
  minLabel?: string | null;
  maxLabel?: string | null;
  minValue?: number | null;
  maxValue?: number | null;
  unit?: string | null;
}

export interface AnswerState {
  questionId: string;
  scaleValue?: number | null;
  booleanValue?: boolean | null;
  numericValue?: number | null;
  skipped?: boolean;
}

interface CardDeckCheckinProps {
  questions: QuestionItem[];
  initialAnswers?: Record<string, AnswerState>;
  onComplete: (answers: AnswerState[]) => Promise<void>;
}

const CATEGORY_COLOR: Record<string, string> = {
  SYMPTOM: HEALTH_COLORS.symptom.primary,
  ADHERENCE: HEALTH_COLORS.adherence.primary
};

function getPainInfo(val: number) {
  if (val <= 2) return { icon: Smile, label: "Minimal", color: HEALTH_COLORS.improving.primary };
  if (val <= 5) return { icon: Meh, label: "Moderate", color: HEALTH_COLORS.stable.primary };
  if (val <= 8) return { icon: Frown, label: "Severe", color: HEALTH_COLORS.deteriorating.primary };
  return { icon: AlertOctagon, label: "Critical", color: HEALTH_COLORS.error.primary };
}

export function CardDeckCheckin({
  questions,
  initialAnswers = {},
  onComplete
}: CardDeckCheckinProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] =
    useState<Record<string, AnswerState>>(initialAnswers);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-14, 14]);
  const cardOpacity = useTransform(
    x,
    [-200, -120, 0, 120, 200],
    [0, 1, 1, 1, 0]
  );
  const yesOpacity = useTransform(x, [0, 80], [0, 1]);
  const noOpacity = useTransform(x, [-80, 0], [1, 0]);

  const currentQ = questions[currentIndex];
  const isLast = currentIndex >= questions.length;

  const updateAnswer = (updates: Partial<Omit<AnswerState, "questionId">>) => {
    if (!currentQ) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        ...(prev[currentQ.id] || { questionId: currentQ.id, skipped: false }),
        skipped: false,
        ...updates
      }
    }));
  };

  const advance = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((p) => p + 1);
      x.set(0);
    } else {
      finish();
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex((p) => p - 1);
      x.set(0);
    }
  };

  const handleYes = () => {
    if (currentQ?.type === "YES_NO") updateAnswer({ booleanValue: true });
    advance();
  };

  const handleNo = () => {
    if (currentQ?.type === "YES_NO") updateAnswer({ booleanValue: false });
    advance();
  };

  const handleSkip = () => {
    if (!currentQ) return;
    setAnswers((p) => ({
      ...p,
      [currentQ.id]: { questionId: currentQ.id, skipped: true }
    }));
    advance();
  };

  const finish = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onComplete(Object.values(answers));
      setCompleted(true);
    } catch (err) {
      console.error("Check-in submission failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Completion screen ── */
  if (completed) {
    return (
      <div
        className="mx-auto max-w-md space-y-6 rounded-2xl p-6 sm:p-8 text-center bg-[#1C1C1E] border border-white/[0.08] shadow-apple-md"
      >
        {/* Animated check */}
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#34C759]/10 border border-[#34C759]/20 text-[#34C759]"
        >
          <Check className="h-8 w-8 stroke-[2.5]" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/10 border border-[#34C759]/20 px-2.5 py-0.5 text-xs font-semibold text-[#34C759]">
            <Check className="h-3 w-3" /> Log Recorded
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Daily Check-In Completed
          </h2>
          <p className="mx-auto max-w-xs text-xs text-zinc-400">
            Your responses have been processed and synced with your physician&apos;s clinical overview.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-left">
          <div
            className="space-y-1 rounded-xl p-3.5 bg-white/[0.04] border border-white/[0.08]"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
              <Flame className="h-3.5 w-3.5 text-white" /> Streak
            </div>
            <p className="metric-number text-xl font-bold text-white">
              15 Days
            </p>
            <p className="text-[10px] text-zinc-400">+1 day added</p>
          </div>
          <div
            className="space-y-1 rounded-xl p-3.5 bg-[#007AFF]/10 border border-[#007AFF]/20"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#007AFF]">
              <Trophy className="h-3.5 w-3.5 text-[#007AFF]" /> Adherence
            </div>
            <p className="metric-number text-xl font-bold text-white">100%</p>
            <p className="text-[10px] text-[#007AFF]/80">Optimal recovery</p>
          </div>
        </div>

        <div className="pt-2">
          <Link href="/patient" className="w-full">
            <Button
              variant="default"
              className="w-full font-semibold"
              size="default"
            >
              Return to Dashboard <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLast || !currentQ) {
    return (
      <div className="py-16 text-center text-sm text-text-muted">
        {submitting ? "Submitting check-in…" : "All questions answered."}
      </div>
    );
  }

  const prompt = currentQ.prompt || currentQ.text || "Health Question";
  const currentAns = answers[currentQ.id] || {
    questionId: currentQ.id,
    skipped: false
  };
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const catColor = CATEGORY_COLOR[currentQ.category] ?? "#A1A1AA";

  return (
    <div className="mx-auto max-w-md space-y-6">
      {/* Progress & Back control */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            {currentIndex > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Prev
              </button>
            )}
            <span className="text-text-muted">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>
          <span style={{ color: catColor }} className="font-bold">
            {progressPct}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: catColor }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          />
        </div>
      </div>

      {/* Card stack */}
      <div className="relative flex min-h-[400px] items-center justify-center">
        {/* Back card */}
        {currentIndex + 1 < questions.length && (
          <div
            className="pointer-events-none absolute inset-x-4 bottom-0 top-4 rounded-3xl"
            style={{
              background: "#0D0D0F",
              border: "1px solid rgba(255,255,255,0.05)",
              transform: "scale(0.95) translateY(8px)"
            }}
          />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ.id}
            style={{
              x,
              rotate,
              opacity: cardOpacity,
              background: "#111113",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.7)"
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.7}
            onDragEnd={(_, info) => {
              if (info.offset.x > 100) handleYes();
              else if (info.offset.x < -100) handleNo();
              else x.set(0);
            }}
            initial={{ scale: 0.94, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: -8 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="relative flex min-h-[380px] w-full cursor-grab select-none flex-col gap-6 rounded-3xl p-6 active:cursor-grabbing sm:p-8"
          >
            {/* Swipe badges */}
            <motion.div
              style={{ opacity: yesOpacity }}
              className="pointer-events-none absolute right-5 top-5 z-20 rounded-xl border-2 border-recovery bg-recovery/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-recovery"
            >
              YES
            </motion.div>
            <motion.div
              style={{ opacity: noOpacity }}
              className="pointer-events-none absolute left-5 top-5 z-20 rounded-xl border-2 border-danger bg-danger/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-danger"
            >
              NO
            </motion.div>

            {/* Header */}
            <div className="space-y-3">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{
                  background: `${catColor}12`,
                  color: catColor,
                  border: `1px solid ${catColor}25`
                }}
              >
                {currentQ.category}
              </span>
              <h3 className="text-xl font-semibold leading-snug tracking-tight text-foreground">
                {prompt}
              </h3>
              <p className="text-[11px] text-text-muted">
                Swipe or select your answer
              </p>
            </div>

            {/* Interactive body */}
            <div className="flex-1">
              {currentQ.type === "YES_NO" && (
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleNo}
                    className="transition-apple flex flex-col items-center justify-center gap-2 rounded-2xl py-5 text-sm font-semibold"
                    style={{
                      background:
                        currentAns.booleanValue === false
                          ? "rgba(255,59,48,0.14)"
                          : "rgba(255,255,255,0.03)",
                      border:
                        currentAns.booleanValue === false
                          ? "1px solid rgba(255,59,48,0.35)"
                          : "1px solid rgba(255,255,255,0.07)",
                      color:
                        currentAns.booleanValue === false
                          ? "#FF3B30"
                          : "#71717A"
                    }}
                  >
                    <X className="h-6 w-6" /> No
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleYes}
                    className="transition-apple flex flex-col items-center justify-center gap-2 rounded-2xl py-5 text-sm font-semibold"
                    style={{
                      background:
                        currentAns.booleanValue === true
                          ? "rgba(52,199,89,0.14)"
                          : "rgba(255,255,255,0.03)",
                      border:
                        currentAns.booleanValue === true
                          ? "1px solid rgba(52,199,89,0.35)"
                          : "1px solid rgba(255,255,255,0.07)",
                      color:
                        currentAns.booleanValue === true ? "#34C759" : "#71717A"
                    }}
                  >
                    <Check className="h-6 w-6" /> Yes
                  </motion.button>
                </div>
              )}

              {currentQ.type === "SCALE" &&
                (() => {
                  const min = currentQ.minValue ?? 1;
                  const max = currentQ.maxValue ?? 5;
                  const val = currentAns.scaleValue ?? min;
                  const info = getPainInfo(val);
                  const Icon = info.icon;
                  const scaleOptions = [];
                  for (let i = min; i <= max; i++) {
                    scaleOptions.push(i);
                  }

                  return (
                    <div className="space-y-5">
                      <motion.div
                        animate={{ borderColor: `${info.color}40` }}
                        className="flex items-center gap-3 rounded-2xl border px-4 py-3"
                        style={{ background: `${info.color}0a` }}
                      >
                        <Icon
                          className="h-5 w-5 shrink-0"
                          style={{ color: info.color }}
                        />
                        <div>
                          <span
                            className="text-sm font-semibold"
                            style={{ color: info.color }}
                          >
                            {info.label}
                          </span>
                          <span className="ml-2 text-xs text-text-muted">
                            Rating: {val} / {max}
                          </span>
                        </div>
                      </motion.div>

                      {/* Discrete scale buttons */}
                      <div className="grid grid-cols-5 gap-2">
                        {scaleOptions.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateAnswer({ scaleValue: opt })}
                            className={`flex flex-col items-center justify-center rounded-xl py-3 text-sm font-bold transition-all ${
                              val === opt
                                ? "bg-white/[0.12] border-2 border-white text-white shadow-sm"
                                : "bg-white/[0.03] border border-white/[0.08] text-slate-400 hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2 px-1">
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={val}
                          onChange={(e) =>
                            updateAnswer({
                              scaleValue: parseInt(e.target.value, 10)
                            })
                          }
                          className="w-full accent-white"
                        />
                        <div className="flex justify-between text-[10px] text-text-muted">
                          <span>{currentQ.minLabel || "None (1)"}</span>
                          <span>{currentQ.maxLabel || "Severe (5)"}</span>
                        </div>
                      </div>

                      <Button
                        onClick={advance}
                        variant="secondary"
                        className="w-full"
                        disabled={submitting}
                      >
                        Confirm rating <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  );
                })()}

              {currentQ.type === "NUMERIC" &&
                (() => {
                  const min = currentQ.minValue ?? 0;
                  const max = currentQ.maxValue ?? 999;
                  const val = currentAns.numericValue ?? min;

                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center gap-4">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() =>
                            updateAnswer({
                              numericValue: Math.max(min, val - 1)
                            })
                          }
                          className="transition-apple-fast flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.09] text-slate-300 hover:bg-white/[0.08]"
                        >
                          <Minus className="h-4 w-4" />
                        </motion.button>

                        <div className="min-w-[120px] text-center">
                          <input
                            type="number"
                            min={min}
                            max={max}
                            value={val}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              updateAnswer({
                                numericValue: isNaN(parsed) ? min : parsed
                              });
                            }}
                            className="w-full bg-transparent text-center metric-number text-4xl font-bold tracking-tighter text-foreground outline-none"
                          />
                          {currentQ.unit && (
                            <p className="mt-0.5 text-xs text-text-muted font-medium">
                              {currentQ.unit}
                            </p>
                          )}
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() =>
                            updateAnswer({
                              numericValue: Math.min(max, val + 1)
                            })
                          }
                          className="transition-apple-fast flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.09] text-slate-300 hover:bg-white/[0.08]"
                        >
                          <Plus className="h-4 w-4" />
                        </motion.button>
                      </div>

                      <Button
                        onClick={advance}
                        variant="secondary"
                        className="w-full"
                        disabled={submitting}
                      >
                        Confirm value <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  );
                })()}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom actions */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleSkip}
          disabled={submitting}
          className="transition-apple-fast flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium text-text-muted hover:bg-white/[0.04] hover:text-foreground disabled:opacity-50"
        >
          <SkipForward className="h-3.5 w-3.5" /> Skip Question
        </button>
        <div className="flex gap-2">
          {currentQ.type === "YES_NO" && (
            <>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={handleNo}
                disabled={submitting}
                className="transition-apple flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: "rgba(255,59,48,0.10)",
                  border: "1px solid rgba(255,59,48,0.25)",
                  color: "#FF3B30"
                }}
              >
                <X className="h-5 w-5" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={handleYes}
                disabled={submitting}
                className="transition-apple flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: "rgba(52,199,89,0.12)",
                  border: "1px solid rgba(52,199,89,0.30)",
                  color: "#34C759"
                }}
              >
                <Check className="h-5 w-5" />
              </motion.button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
