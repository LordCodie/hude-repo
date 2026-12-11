import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiOwnerOrRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { errorResponse, json } from "@/lib/api/http";
import {
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";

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
  const submission = await prisma.submission.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      code: true,
      status: true,
      score: true,
      stdout: true,
      stderr: true,
      createdAt: true,
      problem: {
        select: { id: true, title: true },
      },
    },
  });

  if (!submission) {
    return errorResponse("Submission not found", 404);
  }
  try {
    requireApiOwnerOrRole(user, submission.userId, [
      "LEAD_TUTOR",
      "ADMIN",
    ]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  return json(submission);
});
