import { describe, expect, it } from "vitest";

import {
  otpRequestSchema,
  otpVerifySchema,
  problemCreateSchema,
  profileUpdateSchema,
} from "./schemas";

describe("validation schemas", () => {
  it("accepts only WeThinkCode email domains", () => {
    expect(
      otpRequestSchema.safeParse({
        email: "Student@WETHINKCODE.CO.ZA",
      }).success,
    ).toBe(true);
    expect(
      otpRequestSchema.safeParse({ email: "student@example.com" }).success,
    ).toBe(false);
  });

  it("validates six-digit OTP verification input", () => {
    expect(
      otpVerifySchema.safeParse({
        email: "student@wethinkcode.co.za",
        otp: "123456",
      }).success,
    ).toBe(true);
    expect(
      otpVerifySchema.safeParse({
        email: "student@wethinkcode.co.za",
        otp: "12345",
      }).success,
    ).toBe(false);
  });

  it("rejects empty profile updates", () => {
    expect(profileUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("rejects unknown API fields", () => {
    expect(
      otpRequestSchema.safeParse({
        email: "student@wethinkcode.co.za",
        role: "ADMIN",
      }).success,
    ).toBe(false);
  });

  it("validates problem inputs", () => {
    expect(
      problemCreateSchema.safeParse({
        title: "Sum two values",
        description: "Return the sum of two integers.",
        starterCode: "def add(a, b):\n    pass\n",
        hiddenTestCode:
          "from solution import add\n\ndef test_add():\n    assert add(2, 3) == 5\n",
        difficulty: "EASY",
        pointValue: 10,
      }).success,
    ).toBe(true);
  });
});
