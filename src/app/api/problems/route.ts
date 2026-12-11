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
import { problemCreateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseQueryRequest,
} from "@/lib/validations/request";
import { problemListQuerySchema } from "@/lib/validations/query";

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
  request: Request,
) {
  const parsedQuery = parseQueryRequest(
    request,
    problemListQuerySchema,
  );
  if ("response" in parsedQuery) {
    return parsedQuery.response;
  }
  const { difficulty, completed, q } = parsedQuery.data;
  const user = await getSessionUser();

  if (completed && !user) {
    return errorResponse("Authentication required", 401);
  }
  const problems = await prisma.problem.findMany({
    where: {
      archived: false,
      ...(difficulty ? { difficulty } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              {
                description: {
                  contains: q,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
      ...(completed === "true"
        ? {
            submissions: {
              some: { userId: user!.id, status: "PASSED" },
            },
          }
        : {}),
      ...(completed === "false"
        ? {
            submissions: {
              none: { userId: user!.id, status: "PASSED" },
            },
          }
        : {}),
    },
    select: publicProblemSelect,
    orderBy: { createdAt: "desc" },
  });

  return json(problems);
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
    problemCreateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const problem = await prisma.problem.create({
    data: { ...parsedBody.data, creatorId: user.id },
    select: publicProblemSelect,
  });
  return json(problem, 201);
});
