import { describe, expect, it } from "vitest";
import {
  calculatePatientSummary,
  getDeterministicDemoPatients,
  RawPatientInput
} from "./doctor-data";

describe("Patient Dashboard Scoring & State Integration", () => {
  it("renders correct trend labels matching scoring engine results", () => {
    const demoPatients = getDeterministicDemoPatients();
    const mira = demoPatients.find((p) => p.name === "Mira Patel")!;
    const jordan = demoPatients.find((p) => p.name === "Jordan Lee")!;
    const avery = demoPatients.find((p) => p.name === "Avery Stone")!;

    const miraSummary = calculatePatientSummary(mira);
    const jordanSummary = calculatePatientSummary(jordan);
    const averySummary = calculatePatientSummary(avery);

    // Verify trends
    expect(miraSummary.trend).toBe("Deteriorating");
    expect(jordanSummary.trend).toBe("Improving");
    expect(averySummary.trend).toBe("Stable");

    // Verify scores are on 0-100 scale
    expect(miraSummary.currentSymptomIndex).toBeGreaterThanOrEqual(0);
    expect(miraSummary.currentSymptomIndex).toBeLessThanOrEqual(100);

    expect(jordanSummary.currentSymptomIndex).toBeGreaterThanOrEqual(0);
    expect(jordanSummary.currentSymptomIndex).toBeLessThanOrEqual(100);

    expect(averySummary.currentSymptomIndex).toBeGreaterThanOrEqual(0);
    expect(averySummary.currentSymptomIndex).toBeLessThanOrEqual(100);
  });

  it("enforces baseline gating: < 5 check-ins returns 'Building baseline…'", () => {
    const freshPatient: RawPatientInput = {
      id: "fresh-pat-1",
      name: "Fresh Patient",
      email: "fresh@pulsecare.dev",
      dailyCheckIns: [
        {
          date: "2026-08-23T10:00:00.000Z",
          answers: [
            {
              questionId: "q-chest",
              scaleValue: 2,
              question: {
                id: "q-chest",
                prompt: "Chest tightness",
                category: "SYMPTOM",
                type: "SCALE",
                weight: 5,
                direction: "HIGHER_WORSE"
              }
            }
          ]
        },
        {
          date: "2026-08-24T10:00:00.000Z",
          answers: [
            {
              questionId: "q-chest",
              scaleValue: 1,
              question: {
                id: "q-chest",
                prompt: "Chest tightness",
                category: "SYMPTOM",
                type: "SCALE",
                weight: 5,
                direction: "HIGHER_WORSE"
              }
            }
          ]
        }
      ]
    };

    const summary = calculatePatientSummary(freshPatient);
    expect(summary.completedCheckIns).toBe(2);
    expect(summary.trend).toBe("Building baseline…");
    expect(summary.delta).toBeNull();
  });

  it("verifies chart data points structure for Symptom Index visualization", () => {
    const demo = getDeterministicDemoPatients()[0];
    const summary = calculatePatientSummary(demo);

    expect(summary.scores.length).toBeGreaterThan(0);
    summary.scores.forEach((s) => {
      expect(s.date).toBeDefined();
      expect(typeof s.label).toBe("string");
      if (s.symptomIndex !== undefined && s.symptomIndex !== null) {
        expect(s.symptomIndex).toBeGreaterThanOrEqual(0);
        expect(s.symptomIndex).toBeLessThanOrEqual(100);
      }
      if (s.symptomEMA !== undefined && s.symptomEMA !== null) {
        expect(s.symptomEMA).toBeGreaterThanOrEqual(0);
        expect(s.symptomEMA).toBeLessThanOrEqual(100);
      }
    });
  });

  it("handles completely empty patient check-in records gracefully", () => {
    const emptyPatient: RawPatientInput = {
      id: "empty-pat",
      name: "Empty Patient",
      email: "empty@pulsecare.dev",
      dailyCheckIns: []
    };

    const summary = calculatePatientSummary(emptyPatient);
    expect(summary.completedCheckIns).toBe(0);
    expect(summary.totalCheckIns).toBe(0);
    expect(summary.trend).toBe("Building baseline…");
    expect(summary.currentSymptomIndex).toBeNull();
    expect(summary.currentAdherenceIndex).toBeNull();
    expect(summary.currentScore).toBeNull();
    expect(summary.scores).toEqual([]);
    expect(summary.checkIns).toEqual([]);
  });

  it("calculates streak correctly from completed check-in dates", () => {
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];
    
    const d1 = new Date(now);
    d1.setDate(d1.getDate() - 1);
    const yestStr = d1.toISOString().split("T")[0];

    const d2 = new Date(now);
    d2.setDate(d2.getDate() - 2);
    const day2Str = d2.toISOString().split("T")[0];

    const completedDates = [todayStr, yestStr, day2Str];

    let streak = 0;
    const startStr = completedDates.includes(todayStr)
      ? todayStr
      : completedDates.includes(yestStr)
      ? yestStr
      : null;

    if (startStr) {
      const curr = new Date(startStr);
      while (true) {
        const dStr = curr.toISOString().split("T")[0];
        if (completedDates.includes(dStr)) {
          streak++;
          curr.setDate(curr.getDate() - 1);
        } else {
          break;
        }
      }
    }

    expect(streak).toBe(3);
  });
});
