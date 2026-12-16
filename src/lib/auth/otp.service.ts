import { createHash, randomInt, timingSafeEqual } from "node:crypto";

import { prisma } from "../db/prisma";
import { AppError } from "../errors/app-error";
import {
  consumeOtpRequestSlot,
  OtpRequestLimitedError,
} from "./rate-limit";
import { isWeThinkCodeEmail } from "./email";

export type OtpRequestErrorCode =
  | "LIMITED"
  | "DELIVERY_FAILED"
  | "DELIVERY_NOT_CONFIGURED";

export class OtpRequestError extends AppError {
  constructor(public readonly reason: OtpRequestErrorCode) {
    const config =
      reason === "LIMITED"
        ? {
            message: "Too many OTP requests",
            code: "RATE_LIMITED" as const,
            status: 429,
          }
        : reason === "DELIVERY_NOT_CONFIGURED"
          ? {
              message: "OTP delivery is not configured",
              code: "DEPENDENCY_UNAVAILABLE" as const,
              status: 503,
            }
          : {
              message: "OTP delivery failed",
              code: "DEPENDENCY_FAILURE" as const,
              status: 502,
            };
    super(config.message, config.code, config.status);
    this.name = "OtpRequestError";
  }
}

export class OtpVerificationError extends AppError {
  constructor() {
    super("Invalid or expired OTP", "UNAUTHENTICATED", 401);
    this.name = "OtpVerificationError";
  }
}

function hashOtp(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export async function requestOtp(
  email: string,
  options: {
    ip?: string;
    deliveryUrl?: string;
    production: boolean;
    exposeCode: boolean;
  },
) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isWeThinkCodeEmail(normalizedEmail)) {
    throw new OtpRequestError("DELIVERY_FAILED");
  }

  try {
    if (options.ip) {
      await consumeOtpRequestSlot("IP", options.ip, 20);
    }
    await consumeOtpRequestSlot("EMAIL", normalizedEmail, 5);
  } catch (error) {
    if (error instanceof OtpRequestLimitedError) {
      throw new OtpRequestError("LIMITED");
    }
    throw error;
  }

  const code = randomInt(100_000, 1_000_000).toString();
  const codeHash = hashOtp(code);
  const otp = await prisma.$transaction(async (tx) => {
    await tx.otpCode.deleteMany({
      where: { email: normalizedEmail, consumed: false },
    });
    return tx.otpCode.create({
      data: {
        email: normalizedEmail,
        codeHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
  });

  if (options.deliveryUrl) {
    try {
      const response = await fetch(options.deliveryUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, code }),
      });
      if (!response.ok) {
        await prisma.otpCode.delete({ where: { id: otp.id } });
        throw new OtpRequestError("DELIVERY_FAILED");
      }
    } catch (error) {
      if (error instanceof OtpRequestError) {
        throw error;
      }
      await prisma.otpCode.delete({ where: { id: otp.id } });
      throw new OtpRequestError("DELIVERY_FAILED");
    }
  } else if (options.production) {
    await prisma.otpCode.delete({ where: { id: otp.id } });
    throw new OtpRequestError("DELIVERY_NOT_CONFIGURED");
  }

  return {
    code: options.exposeCode ? code : undefined,
  };
}

export async function verifyOtp(email: string, code: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedCode = code.trim();
  if (
    !isWeThinkCodeEmail(normalizedEmail) ||
    !/^\d{6}$/.test(normalizedCode)
  ) {
    throw new OtpVerificationError();
  }

  const otp = await prisma.otpCode.findFirst({
    where: {
      email: normalizedEmail,
      consumed: false,
      attempts: { lt: 5 },
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) {
    throw new OtpVerificationError();
  }

  const valid = safeEqual(hashOtp(normalizedCode), otp.codeHash);
  const claimed = await prisma.otpCode.updateMany({
    where: {
      id: otp.id,
      consumed: false,
      attempts: { lt: 5 },
    },
    data: {
      attempts: { increment: 1 },
      consumed: valid,
    },
  });
  if (claimed.count !== 1 || !valid) {
    throw new OtpVerificationError();
  }

  return prisma.user.upsert({
    where: { email: normalizedEmail },
    create: {
      email: normalizedEmail,
      name: normalizedEmail.split("@")[0],
      emailVerified: new Date(),
    },
    update: { emailVerified: new Date() },
  });
}
