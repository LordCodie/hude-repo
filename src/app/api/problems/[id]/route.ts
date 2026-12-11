import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import { getSessionUser } from "@/lib/auth/session";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { problemUpdateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";

const publicProblemSelect = {
  id: true,
  title: true,
  description: true,
  starterCode: true,
  difficulty: true,
  pointValue: true,
  archived: true,
  creatorId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const GET = withApiErrorHandling(async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const parsedParams = await parseParamsRequest(
    context,
    idParamSchema,
  );
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const { id } = parsedParams.data;
  const user = await getSessionUser();
  const problem = await prisma.problem.findUnique({
    where: { id },
    select: {
      ...publicProblemSelect,
      submissions: user
        ? {
            where: { userId: user.id },
            select: {
              id: true,
              status: true,
              score: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
          }
        : false,
    },
  });

  if (!problem) {
    return errorResponse("Problem not found", 404);
  }
  return json(problem);
});

export const PATCH = withApiErrorHandling(async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
    requireApiRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedParams = await parseParamsRequest(
    context,
    idParamSchema,
  );
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const { id } = parsedParams.data;
  const parsedBody = await parseJsonRequest(
    request,
    problemUpdateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const existing = await prisma.problem.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return errorResponse("Problem not found", 404);
  }

  const problem = await prisma.problem.update({
    where: { id },
    data: parsedBody.data,
    select: publicProblemSelect,
  });
  return json(problem);
});
