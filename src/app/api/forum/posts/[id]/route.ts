import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiOwnerOrRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { forumPostUpdateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";
import { forumNudges } from "@/lib/services/forum";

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
  const post = await prisma.forumPost.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      content: true,
      problemId: true,
      createdAt: true,
      updatedAt: true,
      problem: {
        select: {
          id: true,
          title: true,
          difficulty: true,
        },
      },
      author: { select: { id: true, name: true, role: true } },
      replies: {
        select: {
          id: true,
          content: true,
          createdAt: true,
          updatedAt: true,
          author: { select: { id: true, name: true, role: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!post) {
    return errorResponse("Post not found", 404);
  }
  return json({
    ...post,
    nudges: forumNudges(post.content),
    replies: post.replies.map((reply) => ({
      ...reply,
      nudges: forumNudges(reply.content),
    })),
  });
});

async function findEditablePost(id: string) {
  return prisma.forumPost.findUnique({
    where: { id },
    select: { id: true, authorId: true },
  });
}

export const PATCH = withApiErrorHandling(async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }
  const parsedBody = await parseJsonRequest(
    request,
    forumPostUpdateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const parsedParams = await parseParamsRequest(
    context,
    idParamSchema,
  );
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const { id } = parsedParams.data;
  const post = await findEditablePost(id);
  if (!post) {
    return errorResponse("Post not found", 404);
  }
  try {
    requireApiOwnerOrRole(user, post.authorId, [
      "LEAD_TUTOR",
      "ADMIN",
    ]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const updated = await prisma.forumPost.update({
    where: { id },
    data: parsedBody.data,
  });
  return json(updated);
});

export const DELETE = withApiErrorHandling(async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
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
  const post = await findEditablePost(id);
  if (!post) {
    return errorResponse("Post not found", 404);
  }
  try {
    requireApiOwnerOrRole(user, post.authorId, [
      "LEAD_TUTOR",
      "ADMIN",
    ]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  await prisma.forumPost.delete({ where: { id } });
  return json({ deleted: true });
});
