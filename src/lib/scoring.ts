export type QuestionType = "YES_NO" | "SCALE" | "NUMERIC";
export type QuestionCategory = "SYMPTOM" | "ADHERENCE";
export type Direction = "HIGHER_BETTER" | "HIGHER_WORSE";

export interface QuestionData {
  id: string;
  category: QuestionCategory;
  type: QuestionType;
  weight: number;
  direction: Direction;
  minValue?: number | null;
  maxValue?: number | null;
  rangeMin?: number | null;
  rangeMax?: number | null;
  hardMin?: number | null;
  hardMax?: number | null;
}

export interface AnswerData {
  questionId: string;
  boolValue?: boolean | null;
  scaleValue?: number | null;
  numericValue?: number | null;
  skipped?: boolean | null;
}

export interface AnswerWithQuestion {
  question: QuestionData;
  answer: AnswerData;
}

/**
 * Normalizes a single raw answer into a 0-100 score.
 * 100 indicates optimal health / adherence; 0 indicates severe symptom / non-adherence.
 */
export function normalizeAnswer(question: QuestionData, answer: AnswerData): number | null {
  if (answer.skipped) {
    return null;
  }

  const { type, direction } = question;

  if (type === "YES_NO") {
    if (typeof answer.boolValue !== "boolean") return null;
    if (direction === "HIGHER_BETTER") {
      return answer.boolValue ? 100 : 0;
    } else {
      return answer.boolValue ? 0 : 100;
    }
  }

  if (type === "SCALE") {
    if (typeof answer.scaleValue !== "number") return null;
    const min = question.minValue ?? 1;
    const max = question.maxValue ?? 5;
    if (max <= min) return 100;

    const clampedVal = Math.max(min, Math.min(max, answer.scaleValue));
    const rawPct = ((clampedVal - min) / (max - min)) * 100;

    return direction === "HIGHER_BETTER" ? rawPct : 100 - rawPct;
  }

  if (type === "NUMERIC") {
    if (typeof answer.numericValue !== "number") return null;
    const val = answer.numericValue;

    const rMin = question.rangeMin ?? null;
    const rMax = question.rangeMax ?? null;
    const hMin = question.hardMin ?? null;
    const hMax = question.hardMax ?? null;

    // Ideal range check: inside target range -> 100
    if (rMin !== null && rMax !== null && val >= rMin && val <= rMax) {
      return 100;
    }

    if (rMin !== null && val < rMin) {
      if (hMin !== null && val <= hMin) return 0;
      if (hMin !== null) {
        return Math.max(0, Math.min(100, ((val - hMin) / (rMin - hMin)) * 100));
      }
      // If no hardMin, simple distance degradation
      return Math.max(0, 100 - (rMin - val) * 10);
    }

    if (rMax !== null && val > rMax) {
      if (hMax !== null && val >= hMax) return 0;
      if (hMax !== null) {
        return Math.max(0, Math.min(100, ((hMax - val) / (hMax - rMax)) * 100));
      }
      return Math.max(0, 100 - (val - rMax) * 10);
    }

    // If min/max bounds are provided without target ranges (e.g. scale 0-10 or standard numeric bounds)
    if (
      question.minValue !== undefined &&
      question.minValue !== null &&
      question.maxValue !== undefined &&
      question.maxValue !== null
    ) {
      const min = question.minValue;
      const max = question.maxValue;
      if (max > min) {
        const clampedVal = Math.max(min, Math.min(max, val));
        const rawPct = ((clampedVal - min) / (max - min)) * 100;
        return direction === "HIGHER_BETTER" ? rawPct : 100 - rawPct;
      }
    }

    // Default Fallback respecting direction
    if (direction === "HIGHER_WORSE") {
      return Math.max(0, Math.min(100, 100 - val));
    }
    return Math.max(0, Math.min(100, val));
  }

  return null;
}

/**
 * Calculates weighted index for a specific question category (0-100).
 * Skipped questions contribute nothing to numerator or denominator.
 */
export function calculateCategoryIndex(
  items: AnswerWithQuestion[],
  category: QuestionCategory
): number | null {
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const item of items) {
    if (item.question.category !== category) continue;

    const normalized = normalizeAnswer(item.question, item.answer);
    if (normalized === null) continue;

    const w = item.question.weight || 1;
    totalWeightedScore += normalized * w;
    totalWeight += w;
  }

  if (totalWeight === 0) return null;
  return Math.round((totalWeightedScore / totalWeight) * 10) / 10;
}

/**
 * Computes overall daily score from Symptom and Adherence indices.
 */
export function calculateDailyScore(
  symptomIndex: number | null,
  adherenceIndex: number | null
): number | null {
  if (symptomIndex === null && adherenceIndex === null) return null;
  if (symptomIndex === null) return adherenceIndex;
  if (adherenceIndex === null) return symptomIndex;

  // 60% Symptom Index, 40% Adherence Index weight
  return Math.round((symptomIndex * 0.6 + adherenceIndex * 0.4) * 10) / 10;
}

/**
 * Returns the indices for a completely missed calendar day.
 * Per specification: Adherence Index = 0, Symptom Index = null.
 */
export function calculateMissedDayIndices(): {
  symptomIndex: null;
  adherenceIndex: number;
  dailyScore: number;
} {
  return {
    symptomIndex: null,
    adherenceIndex: 0,
    dailyScore: 0
  };
}

/**
 * Calculates Exponential Moving Average (EMA) smoothing over daily scores.
 * EMA_today = 0.25 * index_today + 0.75 * EMA_yesterday (alpha = 0.25).
 * Days with no data (null) carry the previous EMA forward unchanged.
 */
export function calculateEmaSeries(
  scores: (number | null)[],
  alpha: number = 0.25
): (number | null)[] {
  const result: (number | null)[] = [];
  let prevEma: number | null = null;

  for (const score of scores) {
    if (score === null) {
      result.push(prevEma);
      continue;
    }

    if (prevEma === null) {
      prevEma = score;
    } else {
      prevEma = alpha * score + (1 - alpha) * prevEma;
    }

    result.push(Math.round(prevEma * 10) / 10);
  }

  return result;
}

export type HealthTrend = "Improving" | "Stable" | "Deteriorating" | "Building baseline…";

/**
 * Calculates trend statistics (Delta) comparing two 7-day EMA windows.
 * Δ = mean(EMA, last 7 days) - mean(EMA, preceding 7 days)
 *
 * Rules:
 * - Δ >= +5  -> Improving
 * - Δ <= -5  -> Deteriorating
 * - otherwise -> Stable
 *
 * Baseline gating:
 * - If completed check-in days < baselineGatingThreshold (default 5): "Building baseline…"
 */
export function calculateTrendFromEmaSeries(
  emaSeries: (number | null)[],
  completedDays?: number,
  baselineGatingThreshold: number = 5
): {
  delta: number | null;
  trend: HealthTrend;
  meanLast7: number | null;
  meanPrev7: number | null;
} {
  const validEma = emaSeries.filter((val): val is number => val !== null && typeof val === "number");
  const completed = completedDays ?? validEma.length;

  if (completed < baselineGatingThreshold || validEma.length === 0) {
    return {
      delta: null,
      trend: "Building baseline…",
      meanLast7: null,
      meanPrev7: null
    };
  }

  const N = validEma.length;
  let meanLast: number;
  let meanPrev: number;

  if (N >= 14) {
    const last7 = validEma.slice(-7);
    const prev7 = validEma.slice(-14, -7);
    meanLast = last7.reduce((sum, val) => sum + val, 0) / 7;
    meanPrev = prev7.reduce((sum, val) => sum + val, 0) / 7;
  } else {
    // For 5 to 13 data points, split available points into two comparison windows
    const windowSize = Math.max(1, Math.min(7, Math.floor(N / 2)));
    const lastWindow = validEma.slice(-windowSize);
    const prevWindow = validEma.slice(-2 * windowSize, -windowSize);
    meanLast = lastWindow.reduce((sum, val) => sum + val, 0) / windowSize;
    meanPrev = prevWindow.reduce((sum, val) => sum + val, 0) / windowSize;
  }

  const delta = Math.round((meanLast - meanPrev) * 10) / 10;

  let trend: HealthTrend = "Stable";
  if (delta >= 5) {
    trend = "Improving";
  } else if (delta <= -5) {
    trend = "Deteriorating";
  }

  return {
    delta,
    trend,
    meanLast7: Math.round(meanLast * 10) / 10,
    meanPrev7: Math.round(meanPrev * 10) / 10
  };
}

/**
 * Determines health trend based on EMA series or delta comparison.
 * Supports:
 * - calculateTrend(emaSeries, completedDays?, baselineGatingThreshold?)
 * - calculateTrend(currentScore, baselineScore, completedDays, baselineGatingThreshold)
 * - calculateTrend(delta, null, completedDays, baselineGatingThreshold)
 */
export function calculateTrend(
  currentScoreOrDeltaOrEma: number | (number | null)[] | null,
  baselineScoreOrCompletedDays?: number | null,
  completedDays?: number,
  baselineGatingThreshold: number = 5
): HealthTrend {
  if (currentScoreOrDeltaOrEma === null) {
    return "Building baseline…";
  }

  // If passed an array of EMA values
  if (Array.isArray(currentScoreOrDeltaOrEma)) {
    const completed = typeof baselineScoreOrCompletedDays === "number"
      ? baselineScoreOrCompletedDays
      : undefined;
    const gating = typeof completedDays === "number"
      ? completedDays
      : baselineGatingThreshold;
    return calculateTrendFromEmaSeries(currentScoreOrDeltaOrEma, completed, gating).trend;
  }

  // If passed two scores: currentScore, baselineScore, completedDays
  if (
    typeof currentScoreOrDeltaOrEma === "number" &&
    typeof baselineScoreOrCompletedDays === "number" &&
    typeof completedDays === "number"
  ) {
    if (completedDays < baselineGatingThreshold) {
      return "Building baseline…";
    }
    const diff = currentScoreOrDeltaOrEma - baselineScoreOrCompletedDays;
    if (diff >= 5) return "Improving";
    if (diff <= -5) return "Deteriorating";
    return "Stable";
  }

  // If passed delta directly: calculateTrend(delta, null, completedDays)
  if (typeof currentScoreOrDeltaOrEma === "number") {
    const completed = typeof completedDays === "number"
      ? completedDays
      : typeof baselineScoreOrCompletedDays === "number"
      ? baselineScoreOrCompletedDays
      : 5;
    if (completed < baselineGatingThreshold) {
      return "Building baseline…";
    }
    const delta = currentScoreOrDeltaOrEma;
    if (delta >= 5) return "Improving";
    if (delta <= -5) return "Deteriorating";
    return "Stable";
  }

  return "Building baseline…";
}
