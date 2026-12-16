"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { signIn } from "@/lib/auth/config";
import {
  OtpRequestError,
  requestOtp,
} from "@/lib/auth/otp.service";
import { getClientIp } from "@/lib/auth/client-ip";
import {
  otpRequestSchema,
  otpVerifySchema,
} from "@/lib/validations/schemas";

export type OtpRequestState = {
  sent: boolean;
  email?: string;
  code?: string;
  error?: string;
};

export type OtpVerifyState = {
  error?: string;
};

export async function requestOtpAction(
  _previousState: OtpRequestState,
  formData: FormData,
): Promise<OtpRequestState> {
  const parsed = otpRequestSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return {
      sent: false,
      error: "Use a valid WeThinkCode_ student or staff email.",
    };
  }

  try {
    const requestHeaders = await headers();
    const result = await requestOtp(parsed.data.email, {
      ip: getClientIp(new Headers(requestHeaders)),
      deliveryUrl: process.env.OTP_DELIVERY_URL,
      production: process.env.NODE_ENV === "production",
      exposeCode:
        process.env.NODE_ENV !== "production" &&
        !process.env.OTP_DELIVERY_URL,
    });
    return {
      sent: true,
      email: parsed.data.email,
      code: result.code,
    };
  } catch (error) {
    if (error instanceof OtpRequestError) {
      if (error.reason === "LIMITED") {
        return {
          sent: false,
          error: "Too many OTP requests. Please wait before trying again.",
        };
      }
      if (error.reason === "DELIVERY_NOT_CONFIGURED") {
        return {
          sent: false,
          error: "OTP delivery is temporarily unavailable.",
        };
      }
    }
    console.error("OTP request failed", error);
    return {
      sent: false,
      error: "OTP delivery failed. Please try again.",
    };
  }
}

export async function verifyOtpAction(
  _previousState: OtpVerifyState,
  formData: FormData,
): Promise<OtpVerifyState> {
  const parsed = otpVerifySchema.safeParse({
    email: formData.get("email"),
    otp: formData.get("otp"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid six-digit OTP." };
  }

  let succeeded = false;
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      otp: parsed.data.otp,
      redirect: false,
    });
    succeeded = true;
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "The OTP is invalid or expired." };
    }
    console.error("OTP sign-in failed", error);
    return { error: "Sign-in is temporarily unavailable." };
  }

  if (succeeded) {
    redirect("/");
  }
  return {};
}
