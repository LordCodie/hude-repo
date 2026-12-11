import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("../db/prisma", () => ({
  prisma: {},
}));

import { AppError } from "../errors/app-error";
import { OtpRequestError } from "../auth/otp.service";
import { handleApiError } from "./error-handler";

describe("handleApiError", () => {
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
