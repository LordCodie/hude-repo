import { withApiErrorHandling } from "@/lib/api/error-handler";
import { getSessionUser } from "@/lib/auth/session";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { problemUpdateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";
import { getProblemDetail } from "@/lib/services/problem.service";
import { updateProblem } from "@/lib/services/problem-update.service";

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
  const user = await getSessionUser();
  const problem = await getProblemDetail(id, user?.id);

  if (!problem) {
    return errorResponse("Problem not found", 404);
  }
  return json(problem);
});

export const PATCH = withApiErrorHandling(async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
    requireApiRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"]);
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
  const parsedBody = await parseJsonRequest(
    request,
    problemUpdateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const problem = await updateProblem(id, parsedBody.data);
  return json(problem);
});
