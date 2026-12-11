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
import { forumReplySchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { forumReplyParamsSchema } from "@/lib/validations/params";

async function findEditableReply(id: string, postId: string) {
  return prisma.discussionReply.findFirst({
    where: { id, postId },
    select: { id: true, authorId: true },
  });
}

export const PATCH = withApiErrorHandling(async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; replyId: string }> },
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
    forumReplyParamsSchema,
  );
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const { id, replyId } = parsedParams.data;
  const reply = await findEditableReply(replyId, id);
  if (!reply) {
    return errorResponse("Reply not found", 404);
  }
  try {
    requireApiOwnerOrRole(user, reply.authorId, [
      "LEAD_TUTOR",
      "ADMIN",
    ]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const updated = await prisma.discussionReply.update({
    where: { id: replyId },
    data: parsedBody.data,
  });
  return json(updated);
});

export const DELETE = withApiErrorHandling(async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; replyId: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedParams = await parseParamsRequest(
    context,
    forumReplyParamsSchema,
  );
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const { id, replyId } = parsedParams.data;
  const reply = await findEditableReply(replyId, id);
  if (!reply) {
    return errorResponse("Reply not found", 404);
  }
  try {
    requireApiOwnerOrRole(user, reply.authorId, [
      "LEAD_TUTOR",
      "ADMIN",
    ]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  await prisma.discussionReply.delete({ where: { id: replyId } });
  return json({ deleted: true });
});
