import { randomUUID } from "node:crypto";

import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

import { isAppError } from "../errors/app-error";
import { errorResponse, validationError } from "./http";

function requestId(args: readonly unknown[]) {
  const request = args.find(
    (arg): arg is Request => arg instanceof Request,
  );
  return request?.headers.get("x-request-id") ?? randomUUID();
}

function isPrismaUnavailable(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError ||
    error instanceof Prisma.PrismaClientUnknownRequestError
  );
}

export function handleApiError(
  error: unknown,
  requestId?: string,
) {
  if (error instanceof ZodError) {
    return validationError(error);
  }
  if (isAppError(error)) {
    return errorResponse(
      error.message,
      error.status,
      error.details,
      error.code,
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorResponse(
        "Resource conflict",
        409,
        undefined,
        "CONFLICT",
      );
    }
    if (error.code === "P2025") {
      return errorResponse(
        "Resource not found",
        404,
        undefined,
        "NOT_FOUND",
      );
    }
  }
  if (isPrismaUnavailable(error)) {
    return errorResponse(
      "Service temporarily unavailable",
      503,
      undefined,
      "DEPENDENCY_UNAVAILABLE",
    );
  }

  console.error("Unhandled API error", {
    requestId,
    errorName: error instanceof Error ? error.name : typeof error,
  });
  return errorResponse(
    "Internal server error",
    500,
    undefined,
    "INTERNAL_ERROR",
  );
}

export function withApiErrorHandling<TArgs extends unknown[]>(
  handler: (...args: TArgs) => Promise<Response | undefined>,
) {
  return async (...args: TArgs) => {
    const id = requestId(args);
    try {
      const response = await handler(...args);
      if (!response) {
        return handleApiError(
          new Error("Route handler returned no response"),
          id,
        );
      }
      return response;
    } catch (error) {
      return handleApiError(error, id);
    }
  };
}
