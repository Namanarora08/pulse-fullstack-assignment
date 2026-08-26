import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api/responses";
import {
  calculatePatientSummary,
  getDeterministicDemoPatients,
  RawPatientInput
} from "@/lib/doctor-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type RouteProps = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const normalizedId = decodeURIComponent(id).trim();

    let rawPatient: RawPatientInput | null = null;

    try {
      const dbPatient = await prisma.patient.findFirst({
        where: {
          OR: [
            { id: normalizedId },
            { email: normalizedId },
            { email: { contains: normalizedId, mode: "insensitive" } },
            { name: { contains: normalizedId, mode: "insensitive" } }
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

      if (dbPatient) {
        rawPatient = dbPatient as unknown as RawPatientInput;
      }
    } catch (dbErr) {
      console.warn("Could not load patient chart data from Prisma:", dbErr);
    }

    if (!rawPatient) {
      const demoPatients = getDeterministicDemoPatients();
      const match = demoPatients.find((p) => {
        const idLower = normalizedId.toLowerCase();
        return (
          p.id.toLowerCase() === idLower ||
          p.id.toLowerCase().includes(idLower) ||
          p.name.toLowerCase().includes(idLower) ||
          p.email.toLowerCase().includes(idLower) ||
          (idLower === "demo" && p.id === "patient-avery")
        );
      });

      if (match) {
        rawPatient = match;
      }
    }

    if (!rawPatient) {
      return errorResponse("Patient not found", { status: 404 });
    }

    const summary = calculatePatientSummary(rawPatient);

    return successResponse(summary.scores);
  } catch (error) {
    console.error("Error fetching patient chart data:", error);
    return errorResponse("Failed to fetch chart data", { status: 500 });
  }
}
