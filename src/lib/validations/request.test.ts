import { describe, expect, it } from "vitest";

import { parseJsonRequest, parseQueryRequest } from "./request";
import { otpRequestSchema } from "./schemas";
import { leaderboardQuerySchema } from "./query";

describe("request validation helpers", () => {
  it("returns a validation response for malformed JSON", async () => {
    const request = new Request("http://localhost/api/auth/otp/request", {
      method: "POST",
      body: "{",
      headers: { "content-type": "application/json" },
    });
    const result = await parseJsonRequest(
      request,
      otpRequestSchema,
    );
    expect("response" in result).toBe(true);
    if ("response" in result && result.response) {
      expect(result.response.status).toBe(400);
    }
  });

  it("returns field errors for invalid JSON", async () => {
    const request = new Request("http://localhost/api/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ email: "student@example.com" }),
      headers: { "content-type": "application/json" },
    });
    const result = await parseJsonRequest(
      request,
      otpRequestSchema,
    );
    expect("response" in result).toBe(true);
  });

  it("rejects unknown query parameters", () => {
    const request = new Request(
      "http://localhost/api/leaderboard?timeframe=7d&extra=1",
    );
    const result = parseQueryRequest(
      request,
      leaderboardQuerySchema,
    );
    expect("response" in result).toBe(true);
  });

  it("rejects duplicate query keys", () => {
    const request = new Request(
      "http://localhost/api/leaderboard?timeframe=7d&timeframe=30d",
    );
    const result = parseQueryRequest(
      request,
      leaderboardQuerySchema,
    );
    expect("response" in result).toBe(true);
  });
});
