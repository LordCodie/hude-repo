import { createHash } from "node:crypto";

import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  otpCode: {
    findFirst: vi.fn(),
    updateMany: vi.fn(),
  },
  user: {
    upsert: vi.fn(),
  },
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import {
  OtpVerificationError,
  verifyOtp,
} from "./otp.service";

describe("verifyOtp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("claims a valid OTP and creates or updates the user", async () => {
    const code = "123456";
    prismaMock.otpCode.findFirst.mockResolvedValue({
      id: "otp-id",
      codeHash: createHash("sha256").update(code).digest("hex"),
    });
    prismaMock.otpCode.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.user.upsert.mockResolvedValue({
      id: "user-id",
      name: "student",
      email: "student@wethinkcode.co.za",
      image: null,
      role: "STUDENT",
    });

    await expect(
      verifyOtp("Student@WETHINKCODE.CO.ZA", code),
    ).resolves.toMatchObject({
      id: "user-id",
      role: "STUDENT",
    });
    expect(prismaMock.otpCode.updateMany).toHaveBeenCalledWith({
      where: {
        id: "otp-id",
        consumed: false,
        attempts: { lt: 5 },
      },
      data: {
        attempts: { increment: 1 },
        consumed: true,
      },
    });
  });

  it("rejects an OTP that another request already claimed", async () => {
    const code = "123456";
    prismaMock.otpCode.findFirst.mockResolvedValue({
      id: "otp-id",
      codeHash: createHash("sha256").update(code).digest("hex"),
    });
    prismaMock.otpCode.updateMany.mockResolvedValue({ count: 0 });

    await expect(verifyOtp("student@wethinkcode.co.za", code)).rejects.toBeInstanceOf(
      OtpVerificationError,
    );
    expect(prismaMock.user.upsert).not.toHaveBeenCalled();
  });

  it("accepts student email addresses", async () => {
    const code = "654321";
    prismaMock.otpCode.findFirst.mockResolvedValue({
      id: "student-otp-id",
      codeHash: createHash("sha256").update(code).digest("hex"),
    });
    prismaMock.otpCode.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.user.upsert.mockResolvedValue({
      id: "student-user-id",
      email: "student123@student.wethinkcode.co.za",
      role: "STUDENT",
    });

    await expect(
      verifyOtp("student123@student.wethinkcode.co.za", code),
    ).resolves.toMatchObject({ role: "STUDENT" });
    expect(prismaMock.otpCode.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          email: "student123@student.wethinkcode.co.za",
        }),
      }),
    );
  });

  it("rejects invalid domains before database access", async () => {
    await expect(
      verifyOtp("student@example.com", "123456"),
    ).rejects.toBeInstanceOf(OtpVerificationError);
    expect(prismaMock.otpCode.findFirst).not.toHaveBeenCalled();
  });
});
