import { AppError } from "../errors/app-error";
import { handleApiError } from "../api/error-handler";
import {
  getSessionUser,
  hasRole,
  type AppRole,
  type AppSessionUser,
} from "./session";

export class AuthenticationRequiredError extends AppError {
  constructor() {
    super("Authentication required", "UNAUTHENTICATED", 401);
    this.name = "AuthenticationRequiredError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(message, "FORBIDDEN", 403);
    this.name = "ForbiddenError";
  }
}

export async function requireApiSessionUser() {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthenticationRequiredError();
  }
  return user;
}

export function requireApiRole(
  user: Pick<AppSessionUser, "role">,
  roles: readonly AppRole[],
) {
  if (!hasRole(user, roles)) {
    throw new ForbiddenError();
  }
}

export function requireApiOwner(
  user: Pick<AppSessionUser, "id">,
  ownerId: string,
) {
  if (user.id !== ownerId) {
    throw new ForbiddenError();
  }
}

export function requireApiOwnerOrRole(
  user: Pick<AppSessionUser, "id" | "role">,
  ownerId: string,
  roles: readonly AppRole[],
) {
  if (user.id !== ownerId && !hasRole(user, roles)) {
    throw new ForbiddenError();
  }
}

export function authorizationErrorResponse(error: unknown) {
  return handleApiError(error);
}

