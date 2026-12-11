import { describe, expect, it } from "vitest";

import { isSessionVersionCurrent } from "./session-version";

describe("isSessionVersionCurrent", () => {
  it("accepts matching versions", () => {
    expect(isSessionVersionCurrent(2, 2)).toBe(true);
  });

  it("rejects stale or missing versions", () => {
    expect(isSessionVersionCurrent(1, 2)).toBe(false);
    expect(isSessionVersionCurrent(undefined, 0)).toBe(false);
  });
});
