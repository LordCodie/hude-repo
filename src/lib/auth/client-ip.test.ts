import { describe, expect, it } from "vitest";

import { getClientIp } from "./client-ip";

describe("getClientIp", () => {
  it("uses the first forwarded address", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.10, 70.41.3.18",
    });
    expect(getClientIp(headers)).toBe("203.0.113.10");
  });

  it("falls back to the real-IP header", () => {
    const headers = new Headers({ "x-real-ip": "203.0.113.11" });
    expect(getClientIp(headers)).toBe("203.0.113.11");
  });

  it("uses a generic fallback", () => {
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});
