import { prisma } from "@/lib/db/prisma";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { errorResponse } from "@/lib/api/http";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import { createContributionSheet } from "@/lib/services/contribution-sheet.service";
import { parseQueryRequest } from "@/lib/validations/request";
import { contributionSheetQuerySchema } from "@/lib/validations/query";

export const GET = withApiErrorHandling(async function GET(request: Request) {
  let user;
  try {
    user = await requireApiSessionUser();
    requireApiRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedQuery = parseQueryRequest(
    request,
    contributionSheetQuerySchema,
  );
  if ("response" in parsedQuery) {
    return parsedQuery.response;
  }

  let month = parsedQuery.data.month;
  if (!month) {
    const latestLog = await prisma.contributionLog.findFirst({
      where: {
        tutorId: user.id,
        sessionDate: { not: null },
        timeIn: { not: null },
        timeOut: { not: null },
      },
      orderBy: [{ sessionDate: "desc" }, { timeIn: "desc" }],
      select: { sessionDate: true },
    });
    if (!latestLog?.sessionDate) {
      return errorResponse("No tutoring hours are available for a sheet", 404);
    }
    month = latestLog.sessionDate.toISOString().slice(0, 7);
  }

  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 1));
  const [tutor, logs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true, role: true },
    }),
    prisma.contributionLog.findMany({
      where: {
        tutorId: user.id,
        sessionDate: { gte: start, lt: end },
        timeIn: { not: null },
        timeOut: { not: null },
      },
      select: {
        sessionDate: true,
        timeIn: true,
        timeOut: true,
        durationMinutes: true,
        summary: true,
        proof: true,
        student: { select: { name: true } },
        problem: { select: { title: true } },
      },
      orderBy: [
        { sessionDate: "asc" },
        { timeIn: "asc" },
        { createdAt: "asc" },
      ],
    }),
  ]);
  if (!tutor || !isTutorRole(tutor.role)) {
    return errorResponse("Tutor profile not found", 404);
  }

  const sessions = logs.flatMap((log) => {
    if (!log.sessionDate || !log.timeIn || !log.timeOut) {
      return [];
    }
    return [{ ...log, sessionDate: log.sessionDate, timeIn: log.timeIn, timeOut: log.timeOut }];
  });
  if (sessions.length === 0) {
    return errorResponse("No tutoring hours found for this month", 404);
  }

  const document = await createContributionSheet({
    month,
    tutor: { name: tutor.name, role: tutor.role },
    logs: sessions,
  });

  return new Response(new Uint8Array(document), {
    status: 200,
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="HuDe_Monthly_Evidence_Sheet_${month}.docx"`,
      "Content-Length": String(document.length),
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    },
  });
});

function isTutorRole(
  role: string,
): role is "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN" {
  return role === "PEER_TUTOR" || role === "LEAD_TUTOR" || role === "ADMIN";
}
