import { describe, expect, it } from "vitest";

import {
  otpRequestSchema,
  otpVerifySchema,
  problemCreateSchema,
  profileUpdateSchema,
  tutorApplicationReviewSchema,
  tutorApplicationSchema,
} from "./schemas";

describe("validation schemas", () => {
  it("accepts WeThinkCode staff and student email domains only", () => {
    expect(
      otpRequestSchema.safeParse({
        email: "Student@WETHINKCODE.CO.ZA",
      }).success,
    ).toBe(true);
    expect(
      otpRequestSchema.safeParse({
        email: "student123@student.wethinkcode.co.za",
      }),
    ).toMatchObject({
      success: true,
      data: { email: "student123@student.wethinkcode.co.za" },
    });
    expect(
      otpRequestSchema.safeParse({ email: "student@example.com" }).success,
    ).toBe(false);
    expect(
      otpRequestSchema.safeParse({
        email: "student@other.wethinkcode.co.za",
      }).success,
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

  it("validates tutor application statements and review decisions", () => {
    expect(
      tutorApplicationSchema.safeParse({
        statement: "I would like to help students understand coding concepts.",
      }).success,
    ).toBe(true);
    expect(
      tutorApplicationSchema.safeParse({ statement: "Too short." }).success,
    ).toBe(false);
    expect(
      tutorApplicationReviewSchema.safeParse({ status: "APPROVED" }).success,
    ).toBe(true);
    expect(
      tutorApplicationReviewSchema.safeParse({ status: "ADMIN" }).success,
    ).toBe(false);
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
