import {
  json,
} from "@/lib/api/http";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  requestOtp,
} from "@/lib/auth/otp.service";
import { getClientIp } from "@/lib/auth/client-ip";
import { otpRequestSchema } from "@/lib/validations/schemas";
import { parseJsonRequest } from "@/lib/validations/request";

export const POST = withApiErrorHandling(async function POST(
  request: Request,
) {
  const parsedBody = await parseJsonRequest(
    request,
    otpRequestSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const result = await requestOtp(parsedBody.data.email, {
    ip: getClientIp(request.headers),
    deliveryUrl: process.env.OTP_DELIVERY_URL,
    production: process.env.NODE_ENV === "production",
    exposeCode:
      process.env.NODE_ENV !== "production" &&
      !process.env.OTP_DELIVERY_URL,
  });
  return json({
    sent: true,
    ...(result.code ? { code: result.code } : {}),
  });
});
