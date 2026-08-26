import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api/responses";
import {
  calculatePatientSummary,
  getDeterministicDemoPatients,
  RawPatientInput
} from "@/lib/doctor-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get("patientId") || "demo";

    let dbPatient: RawPatientInput | null = null;

    try {
      if (patientId && patientId !== "demo") {
        const found = await prisma.patient.findFirst({
          where: {
            OR: [
              { id: patientId },
              { email: patientId }
            ]
          },
          include: {
            dailyCheckIns: {
              orderBy: { date: "asc" },
              include: {
                answers: {
                  include: { question: true }
                }
              }
            }
          }
        });
        if (found) {
          dbPatient = found as unknown as RawPatientInput;
        }
      }

      if (!dbPatient) {
        // Fallback to Avery Stone / stable patient or first patient in DB
        const found = await prisma.patient.findFirst({
          where: {
            OR: [
              { email: "patient.stable@pulsecare.dev" },
              { name: { contains: "Avery" } }
            ]
          },
          include: {
            dailyCheckIns: {
              orderBy: { date: "asc" },
              include: {
                answers: {
                  include: { question: true }
                }
              }
            }
          }
        });
        if (found) {
          dbPatient = found as unknown as RawPatientInput;
        }
      }

      if (!dbPatient) {
        const first = await prisma.patient.findFirst({
          include: {
            dailyCheckIns: {
              orderBy: { date: "asc" },
              include: {
                answers: {
                  include: { question: true }
                }
              }
            }
          }
        });
        if (first) {
          dbPatient = first as unknown as RawPatientInput;
        }
      }
    } catch (dbErr) {
      console.warn("Could not query patient from Prisma, falling back to resilient demo records:", dbErr);
    }

    // If no DB patient found, fallback to deterministic demo patient
    let rawPatient: RawPatientInput;
    if (dbPatient) {
      rawPatient = dbPatient;
    } else {
      const demoPatients = getDeterministicDemoPatients();
      const matched = demoPatients.find(
        (p) => p.id === patientId || p.email === patientId
      );
      rawPatient = matched || demoPatients[1] || demoPatients[0]; // Avery Stone as default
    }

    // Compute complete summary via scoring engine
    const patientSummary = calculatePatientSummary(rawPatient);

    // Compute streak and today's completion status from actual completed check-in history
    const completedDates = Array.from(
      new Set(
        patientSummary.checkIns
          .filter((c) => c.completed)
          .map((c) => new Date(c.date).toISOString().split("T")[0])
      )
    ).sort((a, b) => (a < b ? 1 : -1));

    const todayStr = new Date().toISOString().split("T")[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

    let streak = 0;
    const startStr = completedDates.includes(todayStr)
      ? todayStr
      : completedDates.includes(yesterdayStr)
      ? yesterdayStr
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

    const isCompletedToday = completedDates.includes(todayStr);

    const recentCheckIns = patientSummary.checkIns.slice(0, 7).map((c) => {
      const d = new Date(c.date);
      const dateFormatted = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
      });
      const dIso = d.toISOString().split("T")[0];
      const isToday = dIso === todayStr;
      const isYesterday = dIso === yesterdayStr;
      const displayDate = isToday ? "Today" : isYesterday ? "Yesterday" : dateFormatted;

      return {
        id: c.id,
        date: c.date,
        displayDate,
        completed: c.completed
      };
    });

    const dashboardData = {
      patient: {
        id: patientSummary.id,
        name: patientSummary.name,
        email: patientSummary.email,
        condition: patientSummary.condition
      },
      status: patientSummary.status,
      trend: patientSummary.trend,
      delta: patientSummary.delta,
      completedCheckIns: patientSummary.completedCheckIns,
      totalCheckIns: patientSummary.totalCheckIns,
      streak,
      isCompletedToday,
      lastCheckIn: patientSummary.lastCheckIn,
      lastCheckInFormatted: patientSummary.lastCheckInFormatted,
      currentSymptomIndex: patientSummary.currentSymptomIndex,
      currentAdherenceIndex: patientSummary.currentAdherenceIndex,
      currentScore: patientSummary.currentScore,
      symptomChartData: patientSummary.scores.map((s) => ({
        date: s.date,
        label: s.label,
        symptomIndex: s.symptomIndex,
        symptomEMA: s.symptomEMA
      })),
      recentCheckIns,
      scoreHistory: patientSummary.scores
    };

    return successResponse(dashboardData);
  } catch (error) {
    console.error("Error fetching patient dashboard:", error);
    return errorResponse("Failed to fetch patient dashboard", { status: 500 });
  }
}


