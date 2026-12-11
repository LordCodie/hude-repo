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
import { forumReplySchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";

export const POST = withApiErrorHandling(async function POST(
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
    forumReplySchema,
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
  const post = await prisma.forumPost.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!post) {
    return errorResponse("Post not found", 404);
  }

  const reply = await prisma.discussionReply.create({
    data: {
      postId: post.id,
      authorId: user.id,
      content: parsedBody.data.content,
    },
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, name: true, role: true } },
    },
  });
  return json({ ...reply, nudges: forumNudges(reply.content) }, 201);
});
