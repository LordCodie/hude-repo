import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  json,
} from "@/lib/api/http";
import { runPytest } from "@/lib/services/grading.service";
import {
  createSubmission,
  saveGradingResult,
} from "@/lib/services/submission.service";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";
import { submissionSchema } from "@/lib/validations/schemas";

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
    submissionSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const { problem, submission } = await createSubmission(
    user.id,
    id,
    parsedBody.data.code,
  );

  const result = await runPytest(
    parsedBody.data.code,
    problem.hiddenTestCode,
  );
  const updated = await saveGradingResult(
    submission.id,
    user.id,
    problem.id,
    problem.pointValue,
    result,
  );

  return json({
    id: updated.id,
    status: updated.status,
    score: updated.score,
    stdout: updated.stdout,
    stderr: updated.stderr,
  });
});
