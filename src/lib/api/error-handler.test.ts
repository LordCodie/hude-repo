import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { Prisma } from "@prisma/client";

vi.mock("../db/prisma", () => ({
  prisma: {},
}));
vi.mock("../auth/session", () => ({
  getSessionUser: vi.fn(),
  hasRole: vi.fn(),
}));

import { AppError } from "../errors/app-error";
import {
  AuthenticationRequiredError,
  ForbiddenError,
} from "../auth/authorization";
import {
  ForbiddenDomainError,
  InvalidStateError,
  ResourceConflictError,
  ResourceNotFoundError,
} from "../services/errors";
import { OtpRequestError } from "../auth/otp.service";
import { handleApiError } from "./error-handler";

describe("handleApiError", () => {
  it.each([
    [
      new AuthenticationRequiredError(),
      401,
      "UNAUTHENTICATED",
    ],
    [new ForbiddenError(), 403, "FORBIDDEN"],
    [new ResourceNotFoundError("Missing"), 404, "NOT_FOUND"],
    [new ResourceConflictError("Conflict"), 409, "CONFLICT"],
    [new InvalidStateError("Invalid"), 409, "INVALID_STATE"],
    [new ForbiddenDomainError("Forbidden"), 403, "FORBIDDEN"],
  ])(
    "maps typed errors to the expected status and code",
    async (error, status, code) => {
      const response = handleApiError(error);

      expect(response.status).toBe(status);
      await expect(response.json()).resolves.toMatchObject({
        code,
      });
    },
  );

  it("maps application errors to their public status and code", async () => {
    const response = handleApiError(
      new AppError("Resource not found", "NOT_FOUND", 404),
    );

    await expect(response.json()).resolves.toEqual({
      error: "Resource not found",
      code: "NOT_FOUND",
    });
    expect(response.status).toBe(404);
  });

  it("maps OTP request errors to dependency and rate-limit codes", async () => {
    const limited = handleApiError(
      new OtpRequestError("LIMITED"),
    );
    const unavailable = handleApiError(
      new OtpRequestError("DELIVERY_NOT_CONFIGURED"),
    );
    const failed = handleApiError(
      new OtpRequestError("DELIVERY_FAILED"),
    );

    await expect(limited.json()).resolves.toMatchObject({
      code: "RATE_LIMITED",
    });
    await expect(unavailable.json()).resolves.toMatchObject({
      code: "DEPENDENCY_UNAVAILABLE",
    });
    await expect(failed.json()).resolves.toMatchObject({
      code: "DEPENDENCY_FAILURE",
    });
    expect(limited.status).toBe(429);
    expect(unavailable.status).toBe(503);
    expect(failed.status).toBe(502);
  });

  it("maps Zod errors to validation responses", async () => {
    const schema = z.object({ email: z.string().email() });
    let error: unknown;
    try {
      schema.parse({ email: "invalid" });
    } catch (caught) {
      error = caught;
    }

    const response = handleApiError(error);

    await expect(response.json()).resolves.toMatchObject({
      error: "Invalid request",
      code: "VALIDATION_ERROR",
      details: {
        fieldErrors: {
          email: expect.any(Array),
        },
      },
    });
    expect(response.status).toBe(400);
  });

  it("maps Prisma initialization failures to a safe 503 response", async () => {
    const error = new Prisma.PrismaClientInitializationError(
      "private database connection details",
      "7.10.1",
      "retry",
    );

    const response = handleApiError(error);

    await expect(response.json()).resolves.toEqual({
      error: "Service temporarily unavailable",
      code: "DEPENDENCY_UNAVAILABLE",
    });
    expect(response.status).toBe(503);
  });

  it("maps known Prisma conflicts and missing records", async () => {
    const conflict = handleApiError(
      new Prisma.PrismaClientKnownRequestError(
        "private constraint details",
        {
          code: "P2002",
          clientVersion: "7.10.1",
        },
      ),
    );
    const missing = handleApiError(
      new Prisma.PrismaClientKnownRequestError(
        "private record details",
        {
          code: "P2025",
          clientVersion: "7.10.1",
        },
      ),
    );

    await expect(conflict.json()).resolves.toEqual({
      error: "Resource conflict",
      code: "CONFLICT",
    });
    await expect(missing.json()).resolves.toEqual({
      error: "Resource not found",
      code: "NOT_FOUND",
    });
    expect(conflict.status).toBe(409);
    expect(missing.status).toBe(404);
  });

  it("returns a generic response for unknown errors", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const response = handleApiError(
      new Error("database password and private details"),
      "request-id",
    );

    await expect(response.json()).resolves.toEqual({
      error: "Internal server error",
      code: "INTERNAL_ERROR",
    });
    expect(response.status).toBe(500);
    expect(consoleError).toHaveBeenCalledWith(
      "Unhandled API error",
      expect.objectContaining({
        requestId: "request-id",
        errorName: "Error",
      }),
    );
    consoleError.mockRestore();
  });
});
