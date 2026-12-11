import { prisma } from "@/lib/db/prisma";

export type AuthorizationAuditInput = {
  actorId?: string;
  targetId?: string;
  action: string;
  resource: string;
  decision: "ALLOWED" | "DENIED";
  oldValue?: string;
  newValue?: string;
};

export async function writeAuthorizationAudit(
  input: AuthorizationAuditInput,
) {
  await prisma.authorizationAudit.create({
    data: input,
  });
}
