import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  json,
} from "@/lib/api/http";
import { avatarUpdateSchema } from "@/lib/validations/schemas";
import { parseJsonRequest } from "@/lib/validations/request";

export const PATCH = withApiErrorHandling(async function PATCH(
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
    avatarUpdateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  if (
    parsedBody.data.avatarKey.startsWith("tutor-")
  ) {
    try {
      requireApiRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"]);
    } catch (error) {
      return authorizationErrorResponse(error);
    }
  }

  const profile = await prisma.user.update({
    where: { id: user.id },
    data: { avatarKey: parsedBody.data.avatarKey },
    select: {
      id: true,
      avatarKey: true,
    },
  });
  return json(profile);
});
