import { prisma } from "@/lib/db/prisma";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  authorizationErrorResponse,
  requireApiRole,
  requireApiSessionUser,
} from "@/lib/auth/authorization";
import {
  errorResponse,
  json,
} from "@/lib/api/http";
import { roleUpdateSchema } from "@/lib/validations/schemas";
import {
  parseJsonRequest,
  parseParamsRequest,
} from "@/lib/validations/request";
import { idParamSchema } from "@/lib/validations/params";

export const PATCH = withApiErrorHandling(async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireApiSessionUser();
    requireApiRole(user, ["ADMIN"]);
  } catch (error) {
    return authorizationErrorResponse(error);
  }

  const parsedBody = await parseJsonRequest(
    request,
    roleUpdateSchema,
  );
  if ("response" in parsedBody) {
    return parsedBody.response;
  }

  const parsedParams = await parseParamsRequest(
    context,
    idParamSchema,
  );
  if ("response" in parsedParams) {
    return parsedParams.response;
  }
  const { id } = parsedParams.data;
  if (id === user.id) {
    return errorResponse("Cannot change your own role", 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext('hude:admin-role'))
    `;

    const targets = await tx.$queryRaw<
      Array<{ id: string; role: string; email: string | null }>
    >`
      SELECT "id", "role", "email"
      FROM "User"
      WHERE "id" = ${id}
      FOR UPDATE
    `;
    const target = targets[0];
    if (!target) {
      return null;
    }

    if (
      target.role === "ADMIN" &&
      parsedBody.data.role !== "ADMIN"
    ) {
      const counts = await tx.$queryRaw<Array<{ count: number }>>`
        SELECT COUNT(*)::int AS "count"
        FROM "User"
        WHERE "role" = 'ADMIN'
      `;
      if ((counts[0]?.count ?? 0) <= 1) {
        return "LAST_ADMIN";
      }
    }

    const rows = await tx.$queryRaw<
      Array<{ id: string; email: string | null; role: string }>
    >`
      UPDATE "User"
      SET
        "role" = ${parsedBody.data.role}::"Role",
        "sessionVersion" = "sessionVersion" + 1,
        "updatedAt" = NOW()
      WHERE "id" = ${id}
      RETURNING "id", "email", "role"
    `;
    const changed = rows[0];
    if (!changed) {
      return null;
    }

    await tx.authorizationAudit.create({
      data: {
        actorId: user.id,
        targetId: id,
        action: "ROLE_UPDATE",
        resource: "USER",
        decision: "ALLOWED",
        oldValue: target.role,
        newValue: changed.role,
      },
    });
    return changed;
  });

  if (updated === null) {
    return errorResponse("User not found", 404);
  }
  if (updated === "LAST_ADMIN") {
    return errorResponse("Cannot remove the last admin", 409);
  }
  return json(updated);
});
