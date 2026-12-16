import { withApiErrorHandling } from "@/lib/api/error-handler";
import { json } from "@/lib/api/http";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import { submitTutorApplication } from "@/lib/services/tutor-application.service";
import { parseJsonRequest } from "@/lib/validations/request";
import { tutorApplicationSchema } from "@/lib/validations/schemas";

export const POST = withApiErrorHandling(async function POST(request: Request) {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedBody = await parseJsonRequest(request, tutorApplicationSchema);
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const application = await submitTutorApplication(
    user.id,
    parsedBody.data.statement,
  );
  return json(application, 201);
});
