import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import { hasRole } from "@/lib/auth/session";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { errorResponse, json } from "@/lib/api/http";
import { parseQueryRequest } from "@/lib/validations/request";
import { submissionListQuerySchema } from "@/lib/validations/query";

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
    submissionListQuerySchema,
  );
  if ("response" in parsedQuery) {
    return parsedQuery.response;
  }
  const { userId: requestedUserId, limit } = parsedQuery.data;
  const reviewer = hasRole(user, ["LEAD_TUTOR", "ADMIN"]);
  if (requestedUserId && requestedUserId !== user.id && !reviewer) {
    return errorResponse("Cannot read another user's submissions", 403);
  }

  const submissions = await prisma.submission.findMany({
    where: {
      userId: requestedUserId ?? user.id,
    },
    select: {
      id: true,
      status: true,
      score: true,
      createdAt: true,
      problem: {
        select: { id: true, title: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return json(submissions);
});
