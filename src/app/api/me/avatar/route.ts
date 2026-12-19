import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  json,
} from "@/lib/api/http";
import { avatarUpdateSchema } from "@/lib/validations/schemas";
import { parseJsonRequest } from "@/lib/validations/request";
import { updateAvatar } from "@/lib/services/profile.service";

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

  const profile = await updateAvatar(
    user.id,
    parsedBody.data.avatarKey,
  );
  return json(profile);
});
