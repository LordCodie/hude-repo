import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { profileUpdateSchema } from "@/lib/validations/schemas";
import { parseJsonRequest } from "@/lib/validations/request";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarKey: true,
  points: true,
  onboardingComplete: true,
} as const;

export const GET = withApiErrorHandling(async function GET() {
  let user;
  try {
    user = await requireApiSessionUser();
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: profileSelect,
  });
  if (!profile) {
    return errorResponse("User not found", 404);
  }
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

  const profile = await prisma.user.update({
    where: { id: user.id },
    data: parsedBody.data,
    select: profileSelect,
  });
  return json(profile);
});
