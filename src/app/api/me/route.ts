import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { json } from "@/lib/api/http";
import { profileUpdateSchema } from "@/lib/validations/schemas";
import { parseJsonRequest } from "@/lib/validations/request";
import {
  getProfile,
  updateProfile,
} from "@/lib/services/profile.service";

export const GET = withApiErrorHandling(async function GET() {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const profile = await getProfile(user.id);
  return json(profile);
});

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
    profileUpdateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const profile = await updateProfile(user.id, parsedBody.data);
  return json(profile);
});
