import { hasRole } from "@/lib/auth/session";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  json,
} from "@/lib/api/http";
import { contributionVerifySchema } from "@/lib/validations/schemas";
import {
  resolveContribution,
} from "@/lib/services/contribution.service";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";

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
    contributionVerifySchema,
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
  const reviewer = hasRole(user, ["LEAD_TUTOR", "ADMIN"]);
  const updated = await resolveContribution({
    id,
    verifierId: user.id,
    status: parsedBody.data.status,
    isReviewer: reviewer,
  });
  return json(updated);
});
