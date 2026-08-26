import {
  AnswerData,
  AnswerWithQuestion,
  calculateCategoryIndex,
  calculateDailyScore,
  calculateEmaSeries,
  calculateTrendFromEmaSeries,
  HealthTrend,
  QuestionData
} from "./scoring";

export interface RawAnswerInput {
  id?: string;
  questionId: string;
  boolValue?: boolean | null;
  scaleValue?: number | null;
  numericValue?: number | null;
  question: {
    id: string;
    prompt: string;
    category: "SYMPTOM" | "ADHERENCE";
    type: "YES_NO" | "SCALE" | "NUMERIC";
    weight: number;
    direction: "HIGHER_BETTER" | "HIGHER_WORSE";
    minValue?: number | null;
    maxValue?: number | null;
    rangeMin?: number | null;
    rangeMax?: number | null;
    hardMin?: number | null;
    hardMax?: number | null;
    unit?: string | null;
  };
}

export interface RawCheckInInput {
  id?: string;
  date: Date | string;
  answers: RawAnswerInput[];
}

export interface RawPatientInput {
  id: string;
  name: string;
  email: string;
  condition?: string | null;
  dailyCheckIns?: RawCheckInInput[];
}

export interface DailyScorePoint {
  date: string;
  label: string;
  symptomIndex: number | null;
  adherenceIndex: number | null;
  symptomEMA: number | null;
  adherenceEMA: number | null;
  score: number | null;
  overallScore: number | null;
  overallEMA: number | null;
  value: number | null;
}

export interface FormattedAnswer {
  id: string;
  questionId: string;
  scaleValue: number | null;
  boolValue: boolean | null;
  numericValue: number | null;
  skipped: boolean;
  displayValue: string;
  question: {
    id: string;
    prompt: string;
    category: "SYMPTOM" | "ADHERENCE";
    type: "YES_NO" | "SCALE" | "NUMERIC";
    unit?: string | null;
  };
}

export interface FormattedCheckInAnswerLog {
  id: string;
  date: string;
  completed: boolean;
  answers: FormattedAnswer[];
}

export interface PatientCalculationResult {
  id: string;
  name: string;
  email: string;
  status: HealthTrend;
  trend: HealthTrend;
  condition: string;
  completedCheckIns: number;
  totalCheckIns: number;
  lastCheckIn: string | null;
  lastCheckInFormatted: string;
  delta: number | null;
  meanLast7: number | null;
  meanPrev7: number | null;
  currentSymptomIndex: number | null;
  currentAdherenceIndex: number | null;
  currentScore: number | null;
  currentSymptomEMA: number | null;
  currentAdherenceEMA: number | null;
  currentOverallEMA: number | null;
  scores: DailyScorePoint[];
  checkIns: Array<{
    id: string;
    date: string;
    completed: boolean;
  }>;
  answersLog: FormattedCheckInAnswerLog[];
}

export function formatAnswerDisplayValue(
  type: "YES_NO" | "SCALE" | "NUMERIC",
  boolVal?: boolean | null,
  scaleVal?: number | null,
  numVal?: number | null,
  unit?: string | null
): { skipped: boolean; displayValue: string } {
  const isSkipped =
    (boolVal === null || boolVal === undefined) &&
    (scaleVal === null || scaleVal === undefined) &&
    (numVal === null || numVal === undefined);

  if (isSkipped) {
    return { skipped: true, displayValue: "Skipped" };
  }

  if (type === "YES_NO") {
    return {
      skipped: false,
      displayValue: boolVal ? "Yes" : "No"
    };
  }

  if (type === "SCALE") {
    return {
      skipped: false,
      displayValue: `${scaleVal} / 5`
    };
  }

  if (type === "NUMERIC") {
    return {
      skipped: false,
      displayValue: unit ? `${numVal} ${unit}` : `${numVal}`
    };
  }

  return { skipped: false, displayValue: "Answered" };
}

/**
 * Calculates complete scoring, EMA series, 7-day trend, and formatted history
 * for any patient using the exact scoring engine as the single source of truth.
 */
export function calculatePatientSummary(
  patient: RawPatientInput
): PatientCalculationResult {
  const rawCheckIns = patient.dailyCheckIns || [];

  // Sort check-ins chronologically (oldest -> newest)
  const sortedCheckIns = [...rawCheckIns].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  const dailyScores: (number | null)[] = [];
  const symptomIndices: (number | null)[] = [];
  const adherenceIndices: (number | null)[] = [];
  const dateStrings: string[] = [];
  const checkInSummaries: Array<{ id: string; date: string; completed: boolean }> = [];
  const answersLog: FormattedCheckInAnswerLog[] = [];

  let completedCheckInsCount = 0;

  for (let idx = 0; idx < sortedCheckIns.length; idx++) {
    const ci = sortedCheckIns[idx];
    const d = new Date(ci.date);
    const dateStr = d.toISOString().split("T")[0];
    dateStrings.push(dateStr);

    const checkInId = ci.id || `ci-${patient.id}-${idx}`;

    const items: AnswerWithQuestion[] = (ci.answers || []).map((ans) => {
      const q = ans.question;
      const questionData: QuestionData = {
        id: q.id,
        category: q.category,
        type: q.type,
        weight: q.weight,
        direction: q.direction,
        minValue: q.minValue,
        maxValue: q.maxValue,
        rangeMin: q.rangeMin,
        rangeMax: q.rangeMax,
        hardMin: q.hardMin,
        hardMax: q.hardMax
      };

      const isSkipped =
        ans.boolValue === null &&
        ans.scaleValue === null &&
        ans.numericValue === null;

      const answerData: AnswerData = {
        questionId: q.id,
        boolValue: ans.boolValue,
        scaleValue: ans.scaleValue,
        numericValue: ans.numericValue,
        skipped: isSkipped
      };

      return {
        question: questionData,
        answer: answerData
      };
    });

    const isCompleted = (ci.answers || []).some(
      (a) =>
        a.boolValue !== null &&
        a.boolValue !== undefined ||
        a.scaleValue !== null &&
        a.scaleValue !== undefined ||
        a.numericValue !== null &&
        a.numericValue !== undefined
    );

    if (isCompleted) {
      completedCheckInsCount++;
    }

    checkInSummaries.push({
      id: checkInId,
      date: d.toISOString(),
      completed: isCompleted
    });

    const symptomIdx = calculateCategoryIndex(items, "SYMPTOM");
    const adherenceIdx = calculateCategoryIndex(items, "ADHERENCE");
    const dailyScore = calculateDailyScore(symptomIdx, adherenceIdx);

    symptomIndices.push(symptomIdx);
    adherenceIndices.push(adherenceIdx);
    dailyScores.push(dailyScore);

    // Format raw answers for clinician review
    const formattedAnswers: FormattedAnswer[] = (ci.answers || []).map(
      (ans, aIdx) => {
        const q = ans.question;
        const { skipped, displayValue } = formatAnswerDisplayValue(
          q.type,
          ans.boolValue,
          ans.scaleValue,
          ans.numericValue,
          q.unit
        );

        return {
          id: ans.id || `${checkInId}-ans-${aIdx}`,
          questionId: q.id,
          scaleValue: ans.scaleValue ?? null,
          boolValue: ans.boolValue ?? null,
          numericValue: ans.numericValue ?? null,
          skipped,
          displayValue,
          question: {
            id: q.id,
            prompt: q.prompt,
            category: q.category,
            type: q.type,
            unit: q.unit ?? null
          }
        };
      }
    );

    answersLog.push({
      id: checkInId,
      date: d.toISOString(),
      completed: isCompleted,
      answers: formattedAnswers
    });
  }

  // Calculate EMA series
  const symptomEmaSeries = calculateEmaSeries(symptomIndices, 0.25);
  const adherenceEmaSeries = calculateEmaSeries(adherenceIndices, 0.25);
  const overallEmaSeries = calculateEmaSeries(dailyScores, 0.25);

  // Calculate Trend using baseline gating threshold of 5
  const trendResult = calculateTrendFromEmaSeries(
    overallEmaSeries,
    completedCheckInsCount,
    5
  );

  // Build chart points
  const scores: DailyScorePoint[] = sortedCheckIns.map((_ci, i) => {
    const dateStr = dateStrings[i];
    const parts = dateStr.split("-");
    const label = `${parts[1]}/${parts[2]}`;
    const scoreVal = dailyScores[i];

    return {
      date: dateStr,
      label,
      symptomIndex: symptomIndices[i],
      adherenceIndex: adherenceIndices[i],
      symptomEMA: symptomEmaSeries[i],
      adherenceEMA: adherenceEmaSeries[i],
      score: scoreVal,
      overallScore: scoreVal,
      overallEMA: overallEmaSeries[i],
      value: scoreVal ?? overallEmaSeries[i]
    };
  });

  const lastCheckInObj = sortedCheckIns[sortedCheckIns.length - 1];
  const lastCheckInIso = lastCheckInObj ? new Date(lastCheckInObj.date).toISOString() : null;
  const lastCheckInFormatted = lastCheckInIso
    ? new Date(lastCheckInIso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      })
    : "No check-ins yet";

  const latestIdx = sortedCheckIns.length - 1;

  // Answers log in reverse chronological order (newest first) for UI display
  const reverseAnswersLog = [...answersLog].reverse();

  return {
    id: patient.id,
    name: patient.name,
    email: patient.email,
    status: trendResult.trend,
    trend: trendResult.trend,
    condition: patient.condition || "General Monitoring",
    completedCheckIns: completedCheckInsCount,
    totalCheckIns: sortedCheckIns.length,
    lastCheckIn: lastCheckInIso,
    lastCheckInFormatted,
    delta: trendResult.delta,
    meanLast7: trendResult.meanLast7,
    meanPrev7: trendResult.meanPrev7,
    currentSymptomIndex: latestIdx >= 0 ? symptomIndices[latestIdx] : null,
    currentAdherenceIndex: latestIdx >= 0 ? adherenceIndices[latestIdx] : null,
    currentScore: latestIdx >= 0 ? dailyScores[latestIdx] : null,
    currentSymptomEMA: latestIdx >= 0 ? symptomEmaSeries[latestIdx] : null,
    currentAdherenceEMA: latestIdx >= 0 ? adherenceEmaSeries[latestIdx] : null,
    currentOverallEMA: latestIdx >= 0 ? overallEmaSeries[latestIdx] : null,
    scores,
    checkIns: checkInSummaries.reverse(),
    answersLog: reverseAnswersLog
  };
}

/**
 * Priority rank for worst-first ordering:
 * 1. Deteriorating (most concerning)
 * 2. Stable
 * 3. Improving
 * 4. Building baseline…
 */
export function getTrendPriority(trend: HealthTrend): number {
  switch (trend) {
    case "Deteriorating":
      return 1;
    case "Stable":
      return 2;
    case "Improving":
      return 3;
    case "Building baseline…":
      return 4;
    default:
      return 5;
  }
}

/**
 * Sorts patient list worst-first according to calculated trend,
 * secondary by latest check-in date (descending), tertiary by name (ascending).
 */
export function sortPatientsWorstFirst<
  T extends { status?: string | HealthTrend; trend?: string | HealthTrend; lastCheckIn?: string | null; name: string }
>(patients: T[]): T[] {
  return [...patients].sort((a, b) => {
    const trendA = (a.trend || a.status || "Building baseline…") as HealthTrend;
    const trendB = (b.trend || b.status || "Building baseline…") as HealthTrend;

    const rankA = getTrendPriority(trendA);
    const rankB = getTrendPriority(trendB);

    if (rankA !== rankB) {
      return rankA - rankB;
    }

    // Secondary: Last check-in date (newest first)
    const timeA = a.lastCheckIn ? new Date(a.lastCheckIn).getTime() : 0;
    const timeB = b.lastCheckIn ? new Date(b.lastCheckIn).getTime() : 0;
    if (timeA !== timeB) {
      return timeB - timeA;
    }

    // Tertiary: Alphabetical by name
    return a.name.localeCompare(b.name);
  });
}

// ---------------------------------------------------------------------------
// Deterministic Simulated Roster (Used when database has no seeded entries)
// ---------------------------------------------------------------------------

const DEMO_QUESTIONS = [
  {
    id: "q-med",
    prompt: "Did you take your prescribed medication today?",
    category: "ADHERENCE" as const,
    type: "YES_NO" as const,
    weight: 5,
    direction: "HIGHER_BETTER" as const
  },
  {
    id: "q-act",
    prompt: "Did you complete your recommended activity/exercise?",
    category: "ADHERENCE" as const,
    type: "YES_NO" as const,
    weight: 3,
    direction: "HIGHER_BETTER" as const
  },
  {
    id: "q-pain",
    prompt: "Rate your overall pain level today",
    category: "SYMPTOM" as const,
    type: "SCALE" as const,
    weight: 5,
    direction: "HIGHER_WORSE" as const,
    minValue: 1,
    maxValue: 5
  },
  {
    id: "q-energy",
    prompt: "Rate your energy level today",
    category: "SYMPTOM" as const,
    type: "SCALE" as const,
    weight: 3,
    direction: "HIGHER_BETTER" as const,
    minValue: 1,
    maxValue: 5
  },
  {
    id: "q-hr",
    prompt: "Record your resting heart rate",
    category: "SYMPTOM" as const,
    type: "NUMERIC" as const,
    weight: 4,
    direction: "HIGHER_WORSE" as const,
    rangeMin: 60,
    rangeMax: 90,
    hardMin: 40,
    hardMax: 140,
    unit: "bpm"
  },
  {
    id: "q-temp",
    prompt: "Record your body temperature",
    category: "SYMPTOM" as const,
    type: "NUMERIC" as const,
    weight: 2,
    direction: "HIGHER_WORSE" as const,
    rangeMin: 97.0,
    rangeMax: 99.0,
    hardMin: 95.0,
    hardMax: 104.0,
    unit: "°F"
  }
];

function generateSimulatedCheckIns(
  patientId: string,
  profile: "deteriorating" | "stable" | "improving" | "baseline"
): RawCheckInInput[] {
  const days = profile === "baseline" ? 3 : 30;
  const now = new Date();
  const checkIns: RawCheckInInput[] = [];

  for (let d = days - 1; d >= 0; d--) {
    const date = new Date(now);
    date.setDate(date.getDate() - d);
    date.setHours(9, 0, 0, 0);

    const t = days > 1 ? (days - 1 - d) / (days - 1) : 1; // 0 (start) to 1 (recent)

    let pain: number;
    let energy: number;
    let hr: number;
    let temp: number;
    let med: boolean;
    let act: boolean;

    if (profile === "deteriorating") {
      // Starts healthy (t=0), deteriorates significantly (t=1)
      pain = Math.min(5, Math.max(1, Math.round(1.5 + t * 3.2))); // 2 -> 5
      energy = Math.min(5, Math.max(1, Math.round(4.5 - t * 3.0))); // 5 -> 1
      hr = Math.round(70 + t * 45); // 70 -> 115 bpm (outside target range 60-90)
      temp = Math.round((98.4 + t * 3.2) * 10) / 10; // 98.4 -> 101.6 °F (fever)
      med = t < 0.6; // misses meds in recent days
      act = t < 0.4;
    } else if (profile === "improving") {
      // Starts sick (t=0), steadily improves (t=1)
      pain = Math.min(5, Math.max(1, Math.round(4.8 - t * 3.4))); // 5 -> 1
      energy = Math.min(5, Math.max(1, Math.round(1.5 + t * 3.2))); // 1 -> 5
      hr = Math.round(112 - t * 40); // 112 -> 72 bpm (into healthy target range)
      temp = Math.round((101.2 - t * 2.6) * 10) / 10; // 101.2 -> 98.6 °F
      med = t > 0.3; // adheres to meds in recent weeks
      act = t > 0.5;
    } else if (profile === "stable") {
      // Consistent steady state
      pain = 2;
      energy = 4;
      hr = 74;
      temp = 98.6;
      med = true;
      act = d % 2 === 0;
    } else {
      // baseline (only 3 days)
      pain = 3;
      energy = 3;
      hr = 78;
      temp = 98.6;
      med = true;
      act = true;
    }

    // Occasional skipped answer for realism on day index 10
    const skipHr = d === 10;

    checkIns.push({
      id: `checkin-${patientId}-${d}`,
      date: date.toISOString(),
      answers: [
        {
          id: `ans-${patientId}-${d}-med`,
          questionId: "q-med",
          boolValue: med,
          scaleValue: null,
          numericValue: null,
          question: DEMO_QUESTIONS[0]
        },
        {
          id: `ans-${patientId}-${d}-act`,
          questionId: "q-act",
          boolValue: act,
          scaleValue: null,
          numericValue: null,
          question: DEMO_QUESTIONS[1]
        },
        {
          id: `ans-${patientId}-${d}-pain`,
          questionId: "q-pain",
          boolValue: null,
          scaleValue: pain,
          numericValue: null,
          question: DEMO_QUESTIONS[2]
        },
        {
          id: `ans-${patientId}-${d}-energy`,
          questionId: "q-energy",
          boolValue: null,
          scaleValue: energy,
          numericValue: null,
          question: DEMO_QUESTIONS[3]
        },
        {
          id: `ans-${patientId}-${d}-hr`,
          questionId: "q-hr",
          boolValue: null,
          scaleValue: null,
          numericValue: skipHr ? null : hr,
          question: DEMO_QUESTIONS[4]
        },
        {
          id: `ans-${patientId}-${d}-temp`,
          questionId: "q-temp",
          boolValue: null,
          scaleValue: null,
          numericValue: temp,
          question: DEMO_QUESTIONS[5]
        }
      ]
    });
  }

  return checkIns;
}

export function getDeterministicDemoPatients(): RawPatientInput[] {
  return [
    {
      id: "patient-mira",
      name: "Mira Patel",
      email: "patient.deteriorating@pulsecare.dev",
      condition: "Post-op Care",
      dailyCheckIns: generateSimulatedCheckIns("mira", "deteriorating")
    },
    {
      id: "patient-avery",
      name: "Avery Stone",
      email: "patient.stable@pulsecare.dev",
      condition: "Hypertension Management",
      dailyCheckIns: generateSimulatedCheckIns("avery", "stable")
    },
    {
      id: "patient-jordan",
      name: "Jordan Lee",
      email: "patient.improving@pulsecare.dev",
      condition: "Cardiac Rehabilitation",
      dailyCheckIns: generateSimulatedCheckIns("jordan", "improving")
    }
  ];
}
