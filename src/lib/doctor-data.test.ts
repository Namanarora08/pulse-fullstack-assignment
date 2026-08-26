import { describe, expect, it } from "vitest";
import {
  calculatePatientSummary,
  getDeterministicDemoPatients,
  getTrendPriority,
  sortPatientsWorstFirst
} from "./doctor-data";

describe("Doctor Backend Data Transformation & Dynamic Scoring", () => {
  it("calculates dynamic scores and trends from check-ins via scoring engine", () => {
    const demoPatients = getDeterministicDemoPatients();
    const mira = demoPatients.find((p) => p.name === "Mira Patel")!;
    const jordan = demoPatients.find((p) => p.name === "Jordan Lee")!;
    const avery = demoPatients.find((p) => p.name === "Avery Stone")!;

    const miraSummary = calculatePatientSummary(mira);
    const jordanSummary = calculatePatientSummary(jordan);
    const averySummary = calculatePatientSummary(avery);

    // Verify Mira Patel is Deteriorating based on math
    expect(miraSummary.trend).toBe("Deteriorating");
    expect(miraSummary.status).toBe("Deteriorating");
    expect(miraSummary.delta).toBeLessThanOrEqual(-5);
    expect(miraSummary.completedCheckIns).toBe(30);
    expect(miraSummary.scores.length).toBe(30);

    // Verify Jordan Lee is Improving based on math
    expect(jordanSummary.trend).toBe("Improving");
    expect(jordanSummary.status).toBe("Improving");
    expect(jordanSummary.delta).toBeGreaterThanOrEqual(5);

    // Verify Avery Stone is Stable based on math
    expect(averySummary.trend).toBe("Stable");
    expect(averySummary.status).toBe("Stable");
    expect(averySummary.delta).toBeGreaterThan(-5);
    expect(averySummary.delta).toBeLessThan(5);
  });

  it("gating: patient with < 5 check-ins returns 'Building baseline…'", () => {
    const baselinePatient = {
      id: "test-baseline",
      name: "New Patient",
      email: "new.patient@pulsecare.dev",
      dailyCheckIns: [
        {
          date: "2026-08-20T00:00:00.000Z",
          answers: [
            {
              questionId: "q1",
              scaleValue: 3,
              question: {
                id: "q1",
                prompt: "Pain",
                category: "SYMPTOM" as const,
                type: "SCALE" as const,
                weight: 5,
                direction: "HIGHER_WORSE" as const
              }
            }
          ]
        },
        {
          date: "2026-08-21T00:00:00.000Z",
          answers: [
            {
              questionId: "q1",
              scaleValue: 4,
              question: {
                id: "q1",
                prompt: "Pain",
                category: "SYMPTOM" as const,
                type: "SCALE" as const,
                weight: 5,
                direction: "HIGHER_WORSE" as const
              }
            }
          ]
        }
      ]
    };

    const summary = calculatePatientSummary(baselinePatient);
    expect(summary.completedCheckIns).toBe(2);
    expect(summary.trend).toBe("Building baseline…");
    expect(summary.status).toBe("Building baseline…");
    expect(summary.delta).toBeNull();
  });

  it("sorts worst-first correctly: Deteriorating -> Stable -> Improving -> Building baseline…", () => {
    const patients = [
      { name: "Jordan (Improving)", trend: "Improving" as const, lastCheckIn: "2026-08-25T00:00:00Z" },
      { name: "New (Baseline)", trend: "Building baseline…" as const, lastCheckIn: "2026-08-24T00:00:00Z" },
      { name: "Mira (Deteriorating)", trend: "Deteriorating" as const, lastCheckIn: "2026-08-25T00:00:00Z" },
      { name: "Avery (Stable)", trend: "Stable" as const, lastCheckIn: "2026-08-25T00:00:00Z" }
    ];

    const sorted = sortPatientsWorstFirst(patients);
    expect(sorted.map((p) => p.name)).toEqual([
      "Mira (Deteriorating)",
      "Avery (Stable)",
      "Jordan (Improving)",
      "New (Baseline)"
    ]);
  });

  it("verifies trend priority values", () => {
    expect(getTrendPriority("Deteriorating")).toBe(1);
    expect(getTrendPriority("Stable")).toBe(2);
    expect(getTrendPriority("Improving")).toBe(3);
    expect(getTrendPriority("Building baseline…")).toBe(4);
  });

  it("preserves skipped answers in formatted answers log", () => {
    const demo = getDeterministicDemoPatients()[0];
    const summary = calculatePatientSummary(demo);

    expect(summary.answersLog.length).toBeGreaterThan(0);
    // Find check-in with skipped HR
    const checkInWithSkip = summary.answersLog.find((ci) =>
      ci.answers.some((a) => a.skipped)
    );
    expect(checkInWithSkip).toBeDefined();
    const skippedAns = checkInWithSkip?.answers.find((a) => a.skipped);
    expect(skippedAns?.displayValue).toBe("Skipped");
  });
});
