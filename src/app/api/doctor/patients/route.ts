import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api/responses";
import {
  calculatePatientSummary,
  getDeterministicDemoPatients,
  RawPatientInput,
  sortPatientsWorstFirst
} from "@/lib/doctor-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").toLowerCase().trim();

    let patientsFromDb: RawPatientInput[] = [];

    try {
      const dbPatients = await prisma.patient.findMany({
        where: query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { email: { contains: query, mode: "insensitive" } }
              ]
            }
          : {},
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

      if (dbPatients && dbPatients.length > 0) {
        patientsFromDb = dbPatients as unknown as RawPatientInput[];
      }
    } catch (dbErr) {
      console.warn("Could not load patients from Prisma, using resilient store:", dbErr);
    }

    const patientSource =
      patientsFromDb.length > 0
        ? patientsFromDb
        : getDeterministicDemoPatients().filter((p) => {
            if (!query) return true;
            return (
              p.name.toLowerCase().includes(query) ||
              p.email.toLowerCase().includes(query) ||
              (p.condition && p.condition.toLowerCase().includes(query))
            );
          });

    const calculatedPatients = patientSource.map((p) =>
      calculatePatientSummary(p)
    );

    // Sort worst-first according to calculated trend:
    // Deteriorating -> Stable -> Improving -> Building baseline…
    const sorted = sortPatientsWorstFirst(calculatedPatients);

    const formatted = sorted.map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      status: p.status,
      trend: p.trend,
      condition: p.condition,
      score: p.currentScore,
      symptomIndex: p.currentSymptomIndex,
      adherenceIndex: p.currentAdherenceIndex,
      symptomEMA: p.currentSymptomEMA,
      adherenceEMA: p.currentAdherenceEMA,
      delta: p.delta,
      completedCheckIns: p.completedCheckIns,
      totalCheckIns: p.totalCheckIns,
      lastCheckIn: p.lastCheckIn,
      lastCheckInFormatted: p.lastCheckInFormatted,
      checkIns: p.checkIns
    }));

    return successResponse(formatted);
  } catch (error) {
    console.error("Error in doctor patients API:", error);
    return errorResponse("Failed to fetch patient roster", { status: 500 });
  }
}
