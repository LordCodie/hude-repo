import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { forumNudges } from "@/lib/services/forum";
import { forumPostCreateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseQueryRequest,
} from "@/lib/validations/request";
import { forumListQuerySchema } from "@/lib/validations/query";

export const GET = withApiErrorHandling(async function GET(
  request: Request,
) {
  const parsedQuery = parseQueryRequest(
    request,
    forumListQuerySchema,
  );
  if ("response" in parsedQuery) {
    return parsedQuery.response;
  }
  const { problemId, q } = parsedQuery.data;

  const posts = await prisma.forumPost.findMany({
    where: {
      ...(problemId ? { problemId } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              { content: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      title: true,
      content: true,
      problemId: true,
      createdAt: true,
      updatedAt: true,
      author: {
        select: { id: true, name: true, role: true },
      },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return json(
    posts.map((post) => ({
      ...post,
      replyCount: post._count.replies,
      _count: undefined,
    })),
  );
});

export const POST = withApiErrorHandling(async function POST(
  request: Request,
) {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedBody = await parseJsonRequest(
    request,
    forumPostCreateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  if (parsedBody.data.problemId) {
    const problem = await prisma.problem.findUnique({
      where: { id: parsedBody.data.problemId },
      select: { id: true },
    });
    if (!problem) {
      return errorResponse("Problem not found", 404);
    }
  }

  const post = await prisma.forumPost.create({
    data: { ...parsedBody.data, authorId: user.id },
    select: {
      id: true,
      title: true,
      content: true,
      problemId: true,
      createdAt: true,
      author: { select: { id: true, name: true, role: true } },
    },
  });
  return json({ ...post, nudges: forumNudges(post.content) }, 201);
});
