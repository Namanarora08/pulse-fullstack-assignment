import { describe, expect, it } from "vitest";

import {
  AnswerWithQuestion,
  calculateCategoryIndex,
  calculateDailyScore,
  calculateEmaSeries,
  calculateMissedDayIndices,
  calculateTrend,
  calculateTrendFromEmaSeries,
  normalizeAnswer,
  QuestionData
} from "./scoring";

describe("Scoring Engine - Answer Normalization", () => {
  // Test A — Yes/No normalization
  it("Test A1: normalizes YES_NO for HIGHER_BETTER (Yes -> 100, No -> 0)", () => {
    const q: QuestionData = {
      id: "q-yn-better",
      category: "ADHERENCE",
      type: "YES_NO",
      weight: 1,
      direction: "HIGHER_BETTER"
    };

    expect(normalizeAnswer(q, { questionId: "q-yn-better", boolValue: true })).toBe(100);
    expect(normalizeAnswer(q, { questionId: "q-yn-better", boolValue: false })).toBe(0);
  });

  it("Test A2: normalizes YES_NO for HIGHER_WORSE (Yes -> 0, No -> 100)", () => {
    const q: QuestionData = {
      id: "q-yn-worse",
      category: "SYMPTOM",
      type: "YES_NO",
      weight: 1,
      direction: "HIGHER_WORSE"
    };

    expect(normalizeAnswer(q, { questionId: "q-yn-worse", boolValue: true })).toBe(0);
    expect(normalizeAnswer(q, { questionId: "q-yn-worse", boolValue: false })).toBe(100);
  });

  // Test B — Scale 1-5 normalization
  it("Test B1: normalizes SCALE 1-5 for HIGHER_BETTER (1->0, 2->25, 3->50, 4->75, 5->100)", () => {
    const q: QuestionData = {
      id: "q-scale-better",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 2,
      direction: "HIGHER_BETTER",
      minValue: 1,
      maxValue: 5
    };

    expect(normalizeAnswer(q, { questionId: "q-scale-better", scaleValue: 1 })).toBe(0);
    expect(normalizeAnswer(q, { questionId: "q-scale-better", scaleValue: 2 })).toBe(25);
    expect(normalizeAnswer(q, { questionId: "q-scale-better", scaleValue: 3 })).toBe(50);
    expect(normalizeAnswer(q, { questionId: "q-scale-better", scaleValue: 4 })).toBe(75);
    expect(normalizeAnswer(q, { questionId: "q-scale-better", scaleValue: 5 })).toBe(100);
  });

  it("Test B2: normalizes SCALE 1-5 for HIGHER_WORSE with direction reversal (1->100, 2->75, 3->50, 4->25, 5->0)", () => {
    const q: QuestionData = {
      id: "q-scale-worse",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 2,
      direction: "HIGHER_WORSE",
      minValue: 1,
      maxValue: 5
    };

    expect(normalizeAnswer(q, { questionId: "q-scale-worse", scaleValue: 1 })).toBe(100);
    expect(normalizeAnswer(q, { questionId: "q-scale-worse", scaleValue: 2 })).toBe(75);
    expect(normalizeAnswer(q, { questionId: "q-scale-worse", scaleValue: 3 })).toBe(50);
    expect(normalizeAnswer(q, { questionId: "q-scale-worse", scaleValue: 4 })).toBe(25);
    expect(normalizeAnswer(q, { questionId: "q-scale-worse", scaleValue: 5 })).toBe(0);
  });

  // Section 4 — Numeric normalization
  it("normalizes NUMERIC questions inside target range and at boundaries to 100", () => {
    const q: QuestionData = {
      id: "q-temp",
      category: "SYMPTOM",
      type: "NUMERIC",
      weight: 3,
      direction: "HIGHER_BETTER",
      rangeMin: 97.0,
      rangeMax: 99.0,
      hardMin: 95.0,
      hardMax: 104.0
    };

    // Inside target range
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 98.0 })).toBe(100);
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 98.6 })).toBe(100);

    // At target boundaries
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 97.0 })).toBe(100);
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 99.0 })).toBe(100);
  });

  it("normalizes NUMERIC questions between target range and hard limits with linear interpolation (both sides)", () => {
    const q: QuestionData = {
      id: "q-temp",
      category: "SYMPTOM",
      type: "NUMERIC",
      weight: 3,
      direction: "HIGHER_BETTER",
      rangeMin: 97.0,
      rangeMax: 99.0,
      hardMin: 95.0,
      hardMax: 104.0
    };

    // Lower side linear decay: between hardMin (95.0) and rangeMin (97.0)
    // 96.0 is halfway -> (96.0 - 95.0)/(97.0 - 95.0) * 100 = 50
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 96.0 })).toBe(50);
    // 96.5 is 75% -> (96.5 - 95.0)/(97.0 - 95.0) * 100 = 75
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 96.5 })).toBe(75);

    // Upper side linear decay: between rangeMax (99.0) and hardMax (104.0)
    // 101.5 is halfway -> (104.0 - 101.5)/(104.0 - 99.0) * 100 = 50
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 101.5 })).toBe(50);
  });

  it("normalizes NUMERIC questions at and beyond hard limits to 0", () => {
    const q: QuestionData = {
      id: "q-temp",
      category: "SYMPTOM",
      type: "NUMERIC",
      weight: 3,
      direction: "HIGHER_BETTER",
      rangeMin: 97.0,
      rangeMax: 99.0,
      hardMin: 95.0,
      hardMax: 104.0
    };

    // At hard limits
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 95.0 })).toBe(0);
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 104.0 })).toBe(0);

    // Beyond hard limits
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 94.0 })).toBe(0);
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 93.0 })).toBe(0);
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 105.0 })).toBe(0);
    expect(normalizeAnswer(q, { questionId: "q-temp", numericValue: 106.0 })).toBe(0);
  });

  it("returns null for skipped or missing answers", () => {
    const q: QuestionData = {
      id: "q-any",
      category: "SYMPTOM",
      type: "YES_NO",
      weight: 1,
      direction: "HIGHER_BETTER"
    };

    expect(normalizeAnswer(q, { questionId: "q-any", skipped: true, boolValue: true })).toBeNull();
    expect(normalizeAnswer(q, { questionId: "q-any" })).toBeNull();
  });
});

describe("Scoring Engine - Specification Verification Example", () => {
  // Section 3 — Reference assignment example
  it("Test 1: reproduces the exact assignment reference example yielding Symptom Index ≈ 31.8", () => {
    // 1. Pain: 6 on 0–10 scale | category: symptom | direction: higher_worse | weight: 5 -> 40
    const painQ: QuestionData = {
      id: "q-pain",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 5,
      direction: "HIGHER_WORSE",
      minValue: 0,
      maxValue: 10
    };
    const painScore = normalizeAnswer(painQ, { questionId: "q-pain", scaleValue: 6 });
    expect(painScore).toBe(40);

    // 2. Swelling: Yes | category: symptom | direction: higher_worse | weight: 4 -> 0
    const swellingQ: QuestionData = {
      id: "q-swelling",
      category: "SYMPTOM",
      type: "YES_NO",
      weight: 4,
      direction: "HIGHER_WORSE"
    };
    const swellingScore = normalizeAnswer(swellingQ, { questionId: "q-swelling", boolValue: true });
    expect(swellingScore).toBe(0);

    // 3. Sleep: 4 on 1–5 scale | category: symptom | direction: higher_better | weight: 2 -> 75
    const sleepQ: QuestionData = {
      id: "q-sleep",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 2,
      direction: "HIGHER_BETTER",
      minValue: 1,
      maxValue: 5
    };
    const sleepScore = normalizeAnswer(sleepQ, { questionId: "q-sleep", scaleValue: 4 });
    expect(sleepScore).toBe(75);

    // Expected Symptom Index calculation:
    // (40×5 + 0×4 + 75×2) / 11 = (200 + 0 + 150) / 11 = 350 / 11 ≈ 31.818... -> 31.8
    const checkInItems: AnswerWithQuestion[] = [
      { question: painQ, answer: { questionId: "q-pain", scaleValue: 6 } },
      { question: swellingQ, answer: { questionId: "q-swelling", boolValue: true } },
      { question: sleepQ, answer: { questionId: "q-sleep", scaleValue: 4 } }
    ];

    const symptomIndex = calculateCategoryIndex(checkInItems, "SYMPTOM");
    expect(symptomIndex).toBe(31.8);
  });
});

describe("Scoring Engine - Skip Handling & Weighted Averages", () => {
  // Section 5 — Skip handling
  it("Test 10: excludes skipped questions from weighted average (Q1=80 w5, Q2 skipped w5 -> index = 80, not 40)", () => {
    const q1: QuestionData = {
      id: "q1",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 5,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };
    const q2: QuestionData = {
      id: "q2",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 5,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };

    const items: AnswerWithQuestion[] = [
      { question: q1, answer: { questionId: "q1", scaleValue: 80 } }, // score: 80, weight: 5
      { question: q2, answer: { questionId: "q2", skipped: true } } // skipped -> excluded completely
    ];

    // (80 * 5) / 5 = 80 (MUST NOT BE (80*5 + 0*5)/10 = 40)
    expect(calculateCategoryIndex(items, "SYMPTOM")).toBe(80);
  });

  it("Test 11: returns null when all questions in a category are skipped or unanswered", () => {
    const q1: QuestionData = {
      id: "q1",
      category: "ADHERENCE",
      type: "YES_NO",
      weight: 2,
      direction: "HIGHER_BETTER"
    };

    const items: AnswerWithQuestion[] = [
      { question: q1, answer: { questionId: "q1", skipped: true } }
    ];

    expect(calculateCategoryIndex(items, "ADHERENCE")).toBeNull();
    expect(calculateDailyScore(null, null)).toBeNull();
  });

  // Section 6 — Weighted average verification
  it("calculates non-trivial weighted average correctly: (100×5 + 50×2 + 0×1)/8 = 75", () => {
    const q1: QuestionData = {
      id: "q1",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 5,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };
    const q2: QuestionData = {
      id: "q2",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 2,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };
    const q3: QuestionData = {
      id: "q3",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 1,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };

    const items: AnswerWithQuestion[] = [
      { question: q1, answer: { questionId: "q1", scaleValue: 100 } }, // 100 * 5 = 500
      { question: q2, answer: { questionId: "q2", scaleValue: 50 } }, // 50 * 2 = 100
      { question: q3, answer: { questionId: "q3", scaleValue: 0 } } // 0 * 1 = 0
    ];

    // (500 + 100 + 0) / (5 + 2 + 1) = 600 / 8 = 75
    expect(calculateCategoryIndex(items, "SYMPTOM")).toBe(75);
  });
});

describe("Scoring Engine - Category Independence & Missed Days", () => {
  // Section 12 — Symptom vs Adherence independence
  it("calculates Symptom Index and Adherence Index completely independently", () => {
    const symptomQ1: QuestionData = {
      id: "sq1",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 1,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };
    const symptomQ2: QuestionData = {
      id: "sq2",
      category: "SYMPTOM",
      type: "SCALE",
      weight: 1,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };
    const adherenceQ1: QuestionData = {
      id: "aq1",
      category: "ADHERENCE",
      type: "SCALE",
      weight: 1,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };
    const adherenceQ2: QuestionData = {
      id: "aq2",
      category: "ADHERENCE",
      type: "SCALE",
      weight: 1,
      direction: "HIGHER_BETTER",
      minValue: 0,
      maxValue: 100
    };

    const mixedCheckIn: AnswerWithQuestion[] = [
      { question: symptomQ1, answer: { questionId: "sq1", scaleValue: 80 } },
      { question: symptomQ2, answer: { questionId: "sq2", scaleValue: 60 } },
      { question: adherenceQ1, answer: { questionId: "aq1", scaleValue: 100 } },
      { question: adherenceQ2, answer: { questionId: "aq2", scaleValue: 40 } }
    ];

    // Symptom: (80 + 60) / 2 = 70
    expect(calculateCategoryIndex(mixedCheckIn, "SYMPTOM")).toBe(70);
    // Adherence: (100 + 40) / 2 = 70
    expect(calculateCategoryIndex(mixedCheckIn, "ADHERENCE")).toBe(70);

    // Daily Score: 70 * 0.6 + 70 * 0.4 = 70
    expect(calculateDailyScore(70, 70)).toBe(70);
  });

  it("calculates independent EMA series for Symptom and Adherence indices", () => {
    const symptomScores = [80, 60, 100];
    const adherenceScores = [100, 40, 60];

    const symptomEma = calculateEmaSeries(symptomScores, 0.25);
    const adherenceEma = calculateEmaSeries(adherenceScores, 0.25);

    // Symptom: Day 1: 80, Day 2: 0.25*60 + 0.75*80 = 75, Day 3: 0.25*100 + 0.75*75 = 81.3
    expect(symptomEma[0]).toBe(80);
    expect(symptomEma[1]).toBe(75);
    expect(symptomEma[2]).toBe(81.3);

    // Adherence: Day 1: 100, Day 2: 0.25*40 + 0.75*100 = 85, Day 3: 0.25*60 + 0.75*85 = 78.8
    expect(adherenceEma[0]).toBe(100);
    expect(adherenceEma[1]).toBe(85);
    expect(adherenceEma[2]).toBe(78.8);
  });

  // Section 13 — Missed check-in / Adherence rule
  it("Test 12: treats a completely missed day with Adherence Index = 0 and Symptom Index = null", () => {
    const missedDay = calculateMissedDayIndices();
    expect(missedDay.symptomIndex).toBeNull();
    expect(missedDay.adherenceIndex).toBe(0);
    expect(missedDay.dailyScore).toBe(0);
  });

  it("distinguishes completely missed days (Adherence = 0) from submitted check-ins with skipped adherence questions", () => {
    // Completely missed day
    const missed = calculateMissedDayIndices();
    expect(missed.adherenceIndex).toBe(0);

    // Submitted check-in where user intentionally skipped the question
    const q: QuestionData = {
      id: "q-adh",
      category: "ADHERENCE",
      type: "YES_NO",
      weight: 1,
      direction: "HIGHER_BETTER"
    };
    const submittedWithSkip: AnswerWithQuestion[] = [
      { question: q, answer: { questionId: "q-adh", skipped: true } }
    ];
    // Skipped returns null (not 0)
    expect(calculateCategoryIndex(submittedWithSkip, "ADHERENCE")).toBeNull();
  });
});

describe("Scoring Engine - EMA Smoothing", () => {
  // Section 7 — EMA formula: 0.25 * index_today + 0.75 * EMA_yesterday
  it("Test 2: computes EMA using alpha = 0.25 (prev = 80, today = 60 -> 0.25*60 + 0.75*80 = 75)", () => {
    const rawScores = [80, 60];
    const emaSeries = calculateEmaSeries(rawScores); // default alpha = 0.25

    // Day 1: 80
    expect(emaSeries[0]).toBe(80);
    // Day 2: 0.25 * 60 + 0.75 * 80 = 15 + 60 = 75
    expect(emaSeries[1]).toBe(75);
  });

  it("computes EMA over multiple consecutive days accurately with alpha = 0.25", () => {
    // Day 1: 100 -> EMA = 100
    // Day 2: 60  -> 0.25*60 + 0.75*100 = 15 + 75 = 90
    // Day 3: 50  -> 0.25*50 + 0.75*90  = 12.5 + 67.5 = 80
    // Day 4: 80  -> 0.25*80 + 0.75*80  = 20 + 60 = 80
    const rawScores = [100, 60, 50, 80];
    const emaSeries = calculateEmaSeries(rawScores);

    expect(emaSeries[0]).toBe(100);
    expect(emaSeries[1]).toBe(90);
    expect(emaSeries[2]).toBe(80);
    expect(emaSeries[3]).toBe(80);
  });

  // Section 8 — Missing-day EMA behavior
  it("Test 3: carries forward previous EMA unchanged on missing-data days without injecting zero", () => {
    const rawScores = [80, null, null, 60];
    const emaSeries = calculateEmaSeries(rawScores, 0.25);

    // Day 1: 80
    expect(emaSeries[0]).toBe(80);
    // Day 2 (missed data): retains 80
    expect(emaSeries[1]).toBe(80);
    // Day 3 (missed data): retains 80
    expect(emaSeries[2]).toBe(80);
    // Day 4 (today = 60, prev = 80): 0.25*60 + 0.75*80 = 75
    expect(emaSeries[3]).toBe(75);
  });
});

describe("Scoring Engine - Baseline Gating & Trend Calculations", () => {
  // Section 9 — Baseline gating
  it("Test 5: returns 'Building baseline…' when completed check-ins is 1, 2, 3, or 4", () => {
    const emaHistory = [60, 60, 60, 60, 70];

    // 1 check-in
    expect(calculateTrend(emaHistory.slice(0, 1), 1, 5)).toBe("Building baseline…");
    // 2 check-ins
    expect(calculateTrend(emaHistory.slice(0, 2), 2, 5)).toBe("Building baseline…");
    // 3 check-ins
    expect(calculateTrend(emaHistory.slice(0, 3), 3, 5)).toBe("Building baseline…");
    // 4 check-ins
    expect(calculateTrend(emaHistory.slice(0, 4), 4, 5)).toBe("Building baseline…");
  });

  it("Test 4: enables trend evaluation once patient reaches 5 completed check-ins", () => {
    const emaHistory = [60, 60, 70, 70, 70];
    const result = calculateTrendFromEmaSeries(emaHistory, 5, 5);
    expect(result.trend).toBe("Improving");
    expect(result.delta).toBe(5);
  });

  // Section 10 — Trend calculation over two 7-day EMA windows
  it("Test 6: calculates rolling 14-day EMA trend delta comparing preceding 7 days (mean 50) and last 7 days (mean 60) -> Δ = +10 -> Improving", () => {
    // 14 days of EMA:
    // Preceding 7 days (Days 1–7): all 50 -> mean = 50
    // Last 7 days (Days 8–14): all 60 -> mean = 60
    // Δ = 60 - 50 = +10 -> Improving
    const ema14 = [50, 50, 50, 50, 50, 50, 50, 60, 60, 60, 60, 60, 60, 60];
    const { delta, trend, meanLast7, meanPrev7 } = calculateTrendFromEmaSeries(ema14, 14, 5);

    expect(meanPrev7).toBe(50);
    expect(meanLast7).toBe(60);
    expect(delta).toBe(10);
    expect(trend).toBe("Improving");
  });

  // Section 11 — Exact boundary tests for trend classification
  it("Test 7: classifies Δ >= +5 as 'Improving' (including boundary +5.0)", () => {
    expect(calculateTrend(5.0, null, 14)).toBe("Improving");
    expect(calculateTrend(5.01, null, 14)).toBe("Improving");
    expect(calculateTrend(15.0, null, 14)).toBe("Improving");
  });

  it("Test 8: classifies Δ <= -5 as 'Deteriorating' (including boundary -5.0)", () => {
    expect(calculateTrend(-5.0, null, 14)).toBe("Deteriorating");
    expect(calculateTrend(-5.01, null, 14)).toBe("Deteriorating");
    expect(calculateTrend(-12.3, null, 14)).toBe("Deteriorating");
  });

  it("Test 9: classifies Δ strictly between -5 and +5 as 'Stable' (including +4.99, 0, -4.99)", () => {
    expect(calculateTrend(0, null, 14)).toBe("Stable");
    expect(calculateTrend(4.99, null, 14)).toBe("Stable");
    expect(calculateTrend(-4.99, null, 14)).toBe("Stable");
  });
});

