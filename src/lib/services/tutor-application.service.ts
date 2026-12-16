import { Prisma } from "@prisma/client";

import { AppError } from "@/lib/errors/app-error";
import { isWeThinkCodeStudentEmail } from "@/lib/auth/email";
import { prisma } from "@/lib/db/prisma";

type TransactionClient = Prisma.TransactionClient;

export async function submitTutorApplication(
  applicantId: string,
  statement: string,
) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext('hude:tutor-application-submit'))
    `;

    const users = await tx.$queryRaw<
      Array<{ id: string; email: string | null; role: string }>
    >`
      SELECT "id", "email", "role"
      FROM "User"
      WHERE "id" = ${applicantId}
      FOR UPDATE
    `;
    const applicant = users[0];
    if (!applicant) {
      throw new AppError("User not found", "NOT_FOUND", 404);
    }
    if (
      applicant.role !== "STUDENT" ||
      !applicant.email ||
      !isWeThinkCodeStudentEmail(applicant.email)
    ) {
      throw new AppError(
        "Tutor applications are only available to student accounts.",
        "FORBIDDEN",
        403,
      );
    }

    const latestApplication = await tx.tutorApplication.findFirst({
      where: { applicantId },
      orderBy: { createdAt: "desc" },
      select: { status: true },
    });
    if (latestApplication?.status === "PENDING") {
      throw new AppError(
        "You already have a tutor application waiting for review.",
        "CONFLICT",
        409,
      );
    }

    return tx.tutorApplication.create({
      data: { applicantId, statement },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });
  });
}

export async function reviewTutorApplication(
  applicationId: string,
  reviewerId: string,
  decision: "APPROVED" | "REJECTED",
) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext('hude:tutor-application-review'))
    `;

    const applications = await tx.$queryRaw<
      Array<{ id: string; applicantId: string; status: string }>
    >`
      SELECT "id", "applicantId", "status"
      FROM "TutorApplication"
      WHERE "id" = ${applicationId}
      FOR UPDATE
    `;
    const application = applications[0];
    if (!application) {
      throw new AppError("Tutor application not found", "NOT_FOUND", 404);
    }
    if (application.status !== "PENDING") {
      throw new AppError(
        "This tutor application has already been reviewed.",
        "CONFLICT",
        409,
      );
    }
    if (application.applicantId === reviewerId) {
      throw new AppError(
        "You cannot review your own tutor application.",
        "FORBIDDEN",
        403,
      );
    }

    if (decision === "APPROVED") {
      await promoteApplicant(tx, application.applicantId);
    }

    const reviewed = await tx.tutorApplication.update({
      where: { id: applicationId },
      data: {
        status: decision,
        reviewerId,
        reviewedAt: new Date(),
      },
      select: {
        id: true,
        applicantId: true,
        status: true,
        reviewedAt: true,
      },
    });

    await tx.authorizationAudit.create({
      data: {
        actorId: reviewerId,
        targetId: application.applicantId,
        action: "TUTOR_APPLICATION_REVIEW",
        resource: "TUTOR_APPLICATION",
        decision: "ALLOWED",
        oldValue: "PENDING",
        newValue: decision,
      },
    });

    if (decision === "APPROVED") {
      await tx.authorizationAudit.create({
        data: {
          actorId: reviewerId,
          targetId: application.applicantId,
          action: "ROLE_UPDATE",
          resource: "USER",
          decision: "ALLOWED",
          oldValue: "STUDENT",
          newValue: "PEER_TUTOR",
        },
      });
    }

    return reviewed;
  });
}

async function promoteApplicant(
  tx: TransactionClient,
  applicantId: string,
) {
  const users = await tx.$queryRaw<
    Array<{ id: string; email: string | null; role: string }>
  >`
    SELECT "id", "email", "role"
    FROM "User"
    WHERE "id" = ${applicantId}
    FOR UPDATE
  `;
  const applicant = users[0];
  if (
    !applicant ||
    applicant.role !== "STUDENT" ||
    !applicant.email ||
    !isWeThinkCodeStudentEmail(applicant.email)
  ) {
    throw new AppError(
      "This applicant is no longer eligible for peer tutor approval.",
      "CONFLICT",
      409,
    );
  }

  await tx.user.update({
    where: { id: applicantId },
    data: {
      role: "PEER_TUTOR",
      sessionVersion: { increment: 1 },
    },
  });
}
