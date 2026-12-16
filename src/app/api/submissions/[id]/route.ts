import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { json } from "@/lib/api/http";
import {
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";
import { getSubmissionDetail } from "@/lib/services/submission-detail.service";

export const GET = withApiErrorHandling(async function GET(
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
  const reviewer = user.role === "LEAD_TUTOR" || user.role === "ADMIN";
  const submission = await getSubmissionDetail(
    id,
    user.id,
    reviewer,
  );
  return json(submission);
});
