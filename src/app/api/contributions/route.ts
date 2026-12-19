import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import { hasRole } from "@/lib/auth/session";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { contributionCreateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseQueryRequest,
} from "@/lib/validations/request";
import {
  contributionListQuerySchema,
} from "@/lib/validations/query";
import { getContributionDurationMinutes } from "@/lib/contributions/session-time";

export const GET = withApiErrorHandling(async function GET(
  request: Request,
) {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedQuery = parseQueryRequest(
    request,
    contributionListQuerySchema,
  );
  if ("response" in parsedQuery) {
    return parsedQuery.response;
  }
  const {
    tutorId,
    studentId,
    problemId,
  } = parsedQuery.data;
  const canViewAllLogs = hasRole(user, ["LEAD_TUTOR", "ADMIN"]);

  if (
    !canViewAllLogs &&
    ((hasRole(user, ["PEER_TUTOR"]) && tutorId && tutorId !== user.id) ||
      (!hasRole(user, ["PEER_TUTOR"]) &&
        studentId &&
        studentId !== user.id))
  ) {
    return errorResponse("Cannot read another user's contribution logs", 403);
  }

  const where = {
    ...(problemId ? { problemId } : {}),
    ...(canViewAllLogs
      ? {
          ...(tutorId ? { tutorId } : {}),
          ...(studentId ? { studentId } : {}),
        }
      : hasRole(user, ["PEER_TUTOR"])
        ? {
            tutorId: user.id,
            ...(studentId ? { studentId } : {}),
          }
        : {
            studentId: user.id,
            ...(tutorId ? { tutorId } : {}),
          }),
  };

  const logs = await prisma.contributionLog.findMany({
    where,
    select: {
      id: true,
      tutorId: true,
      studentId: true,
      problemId: true,
      sessionDate: true,
      timeIn: true,
      timeOut: true,
      durationMinutes: true,
      summary: true,
      proof: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return json(logs);
});

export const POST = withApiErrorHandling(async function POST(
  request: Request,
) {
  let user;
  try {
    user = await requireApiSessionUser();
    requireApiRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedBody = await parseJsonRequest(
    request,
    contributionCreateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }
  if (parsedBody.data.studentId === user.id) {
    return errorResponse("A tutor cannot log their own assistance", 400);
  }

  const [student, problem] = await Promise.all([
    prisma.user.findUnique({
      where: {
        id: parsedBody.data.studentId,
        role: "STUDENT",
      },
      select: { id: true },
    }),
    parsedBody.data.problemId
      ? prisma.problem.findUnique({
          where: { id: parsedBody.data.problemId },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);
  if (!student) {
    return errorResponse("Student not found", 404);
  }
  if (parsedBody.data.problemId && !problem) {
    return errorResponse("Problem not found", 404);
  }

  const durationMinutes = getContributionDurationMinutes(
    parsedBody.data.timeIn,
    parsedBody.data.timeOut,
  );
  if (durationMinutes === null || durationMinutes < 5) {
    return errorResponse("Tutoring session times are invalid", 400);
  }

  const log = await prisma.contributionLog.create({
    data: {
      ...parsedBody.data,
      sessionDate: new Date(`${parsedBody.data.sessionDate}T00:00:00.000Z`),
      durationMinutes,
      tutorId: user.id,
      status: "PENDING",
    },
    select: {
      id: true,
      tutorId: true,
      studentId: true,
      problemId: true,
      sessionDate: true,
      timeIn: true,
      timeOut: true,
      durationMinutes: true,
      summary: true,
      proof: true,
      createdAt: true,
    },
  });
  return json(log, 201);
});
