import { randomUUID } from "node:crypto";

import { prisma } from "../db/prisma";

export type OtpRequestScope = "EMAIL" | "IP";

export class OtpRequestLimitedError extends Error {
  constructor() {
    super("Too many OTP requests");
    this.name = "OtpRequestLimitedError";
  }
}

export async function consumeOtpRequestSlot(
  scope: OtpRequestScope,
  key: string,
  maxRequests: number,
) {
  const id = randomUUID();
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    WITH upsert AS (
      INSERT INTO "OtpRequestLimit"
        ("id", "scope", "key", "count", "windowStartedAt", "updatedAt")
      VALUES
        (${id}, ${scope}::"OtpRequestScope", ${key}, 1, NOW(), NOW())
      ON CONFLICT ("scope", "key") DO UPDATE
      SET
        "count" = CASE
          WHEN "OtpRequestLimit"."windowStartedAt" <= NOW() - INTERVAL '1 hour'
          THEN 1
          ELSE "OtpRequestLimit"."count" + 1
        END,
        "windowStartedAt" = CASE
          WHEN "OtpRequestLimit"."windowStartedAt" <= NOW() - INTERVAL '1 hour'
          THEN NOW()
          ELSE "OtpRequestLimit"."windowStartedAt"
        END,
        "updatedAt" = NOW()
      WHERE
        "OtpRequestLimit"."windowStartedAt" <= NOW() - INTERVAL '1 hour'
        OR "OtpRequestLimit"."count" < ${maxRequests}
      RETURNING "count"
    )
    SELECT "count" FROM upsert
  `;

  if (rows.length === 0) {
    throw new OtpRequestLimitedError();
  }
}

