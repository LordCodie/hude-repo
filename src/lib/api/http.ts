import { ZodError } from "zod";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export function errorResponse(
  message: string,
  status = 400,
  details?: unknown,
  code?: string,
) {
  const inferredCode =
    code ??
    (status === 400
      ? "VALIDATION_ERROR"
      : status === 401
        ? "UNAUTHENTICATED"
        : status === 403
          ? "FORBIDDEN"
          : status === 404
            ? "NOT_FOUND"
            : status === 409
              ? "CONFLICT"
              : status === 429
                ? "RATE_LIMITED"
                : status === 502
                  ? "DEPENDENCY_FAILURE"
                  : status === 503
                    ? "DEPENDENCY_UNAVAILABLE"
                    : "INTERNAL_ERROR");
  return json(
    {
      error: message,
      code: inferredCode,
      ...(details ? { details } : {}),
    },
    status,
  );
}

export async function parseJson(request: Request) {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function validationError(error: ZodError) {
  return errorResponse(
    "Invalid request",
    400,
    error.flatten(),
    "VALIDATION_ERROR",
  );
}

export function routeParams(
  context: { params: Promise<Record<string, string>> },
) {
  return context.params;
}
