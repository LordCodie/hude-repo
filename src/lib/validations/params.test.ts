import { describe, expect, it } from "vitest";

import {
  forumReplyParamsSchema,
  idParamSchema,
} from "./params";

describe("route parameter schemas", () => {
  it("accepts CUID1 route IDs", () => {
    expect(
      idParamSchema.safeParse({ id: "ck1234567890abcdefghijkl" }).success,
    ).toBe(true);
  });

  it("rejects malformed route IDs", () => {
    expect(idParamSchema.safeParse({ id: "not-an-id" }).success).toBe(
      false,
    );
  });

  it("validates nested forum IDs", () => {
    expect(
      forumReplyParamsSchema.safeParse({
        id: "ck1234567890abcdefghijkl",
        replyId: "ck1234567890abcdefghijklm",
      }).success,
    ).toBe(true);
  });
});
