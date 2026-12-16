import { withApiErrorHandling } from "@/lib/api/error-handler";
import { json } from "@/lib/api/http";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { reviewTutorApplication } from "@/lib/services/tutor-application.service";
import { parseParamsRequest, parseJsonRequest } from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";
import { tutorApplicationReviewSchema } from "@/lib/validations/schemas";

export const PATCH = withApiErrorHandling(async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
    requireApiRole(user, ["ADMIN"]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedBody = await parseJsonRequest(
    request,
    tutorApplicationReviewSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }
  const parsedParams = await parseParamsRequest(context, idParamSchema);
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const reviewed = await reviewTutorApplication(
    parsedParams.data.id,
    user.id,
    parsedBody.data.status,
  );
  return json(reviewed);
});
