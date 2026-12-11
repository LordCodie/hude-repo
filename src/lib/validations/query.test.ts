import { describe, expect, it } from "vitest";

import {
  leaderboardQuerySchema,
  submissionListQuerySchema,
} from "./query";

describe("query schemas", () => {
  it("defaults and clamps submission limits", () => {
    expect(
      submissionListQuerySchema.parse({}),
    ).toEqual({ limit: 50 });
    expect(
      submissionListQuerySchema.parse({ limit: "999" }),
    ).toEqual({ limit: 100 });
    expect(
      submissionListQuerySchema.parse({ limit: "0" }),
    ).toEqual({ limit: 1 });
  });

  it("rejects invalid numeric limits", () => {
    expect(
      submissionListQuerySchema.safeParse({ limit: "many" }).success,
    ).toBe(false);
  });

  it("validates leaderboard enums", () => {
    expect(
      leaderboardQuerySchema.parse({}),
    ).toEqual({ timeframe: "all" });
    expect(
      leaderboardQuerySchema.safeParse({ role: "OWNER" }).success,
    ).toBe(false);
  });
});
