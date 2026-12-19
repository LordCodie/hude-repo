import { describe, expect, it } from "vitest";

import {
  otpRequestSchema,
  otpVerifySchema,
  avatarUpdateSchema,
  campusSelectionSchema,
  contributionCreateSchema,
  onboardingSchema,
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

  it("only accepts avatars available in the public avatar collection", () => {
    expect(avatarUpdateSchema.safeParse({ avatarKey: "hacker" }).success).toBe(
      true,
    );
    expect(
      onboardingSchema.safeParse({
        name: "Student",
        avatarKey: "panda-bear",
        campus: "ROSEBANK",
      }).success,
    ).toBe(true);
    expect(
      avatarUpdateSchema.safeParse({ avatarKey: "student-blue" }).success,
    ).toBe(false);
  });

  it("validates campus choices and requires a name for Other", () => {
    expect(
      campusSelectionSchema.safeParse({
        campus: "ROSEBANK",
      }).success,
    ).toBe(true);
    expect(
      campusSelectionSchema.safeParse({
        campus: "OTHER",
        campusOther: "West Campus",
      }).success,
    ).toBe(true);
    expect(
      campusSelectionSchema.safeParse({
        campus: "OTHER",
      }).success,
    ).toBe(false);
    expect(
      campusSelectionSchema.safeParse({
        campus: "ROSEBANK",
        campusOther: "West Campus",
      }).success,
    ).toBe(false);
  });

  it("requires a campus when completing onboarding", () => {
    expect(
      onboardingSchema.safeParse({
        name: "Student",
        avatarKey: "bear",
      }).success,
    ).toBe(false);
    expect(
      onboardingSchema.safeParse({
        name: "Student",
        avatarKey: "bear",
        campus: "OTHER",
        campusOther: "  ",
      }).success,
    ).toBe(false);
  });

  it("validates optional campus edits in profile updates", () => {
    expect(profileUpdateSchema.safeParse({ name: "Student" }).success).toBe(
      true,
    );
    expect(
      profileUpdateSchema.safeParse({
        campus: "OTHER",
        campusOther: "West Campus",
      }).success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({
        campus: "OTHER",
      }).success,
    ).toBe(false);
  });

  it("accepts only HTTPS LinkedIn profile URLs and supports clearing them", () => {
    expect(
      onboardingSchema.safeParse({
        name: "Student",
        avatarKey: "bear",
        campus: "ROSEBANK",
        linkedinUrl: "https://www.linkedin.com/in/student",
      }).success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({
        linkedinUrl: "https://linkedin.com/in/student/",
      }).success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({ linkedinUrl: "" }),
    ).toMatchObject({
      success: true,
      data: { linkedinUrl: null },
    });
    expect(
      profileUpdateSchema.safeParse({
        linkedinUrl: "https://example.com/in/student",
      }).success,
    ).toBe(false);
    expect(
      profileUpdateSchema.safeParse({
        linkedinUrl: "http://www.linkedin.com/in/student",
      }).success,
    ).toBe(false);
  });

  it("allows an optional 200-character interesting fact and supports clearing it", () => {
    expect(
      onboardingSchema.safeParse({
        name: "Student",
        avatarKey: "bear",
        campus: "ROSEBANK",
        interestingFact: "I enjoy solving Rubik's cubes.",
      }).success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({
        interestingFact: "x".repeat(200),
      }).success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({ interestingFact: " " }),
    ).toMatchObject({
      success: true,
      data: { interestingFact: null },
    });
    expect(
      profileUpdateSchema.safeParse({
        interestingFact: "x".repeat(201),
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

  it("limits tutoring hours to weekdays from 08:00 through 17:00 SAST", () => {
    const validLog = {
      studentId: "ck1234567890abcdefghijkl",
      sessionDate: "2026-12-14",
      timeIn: "08:00",
      timeOut: "17:00",
      summary: "Helped with a coding problem.",
    };
    expect(contributionCreateSchema.safeParse(validLog).success).toBe(true);
    expect(
      contributionCreateSchema.safeParse({
        ...validLog,
        sessionDate: "2026-12-19",
      }).success,
    ).toBe(false);
    expect(
      contributionCreateSchema.safeParse({
        ...validLog,
        timeIn: "07:59",
      }).success,
    ).toBe(false);
    expect(
      contributionCreateSchema.safeParse({
        ...validLog,
        timeOut: "17:01",
      }).success,
    ).toBe(false);
    expect(
      contributionCreateSchema.safeParse({
        ...validLog,
        timeIn: "09:00",
        timeOut: "09:04",
      }).success,
    ).toBe(false);
  });
});
