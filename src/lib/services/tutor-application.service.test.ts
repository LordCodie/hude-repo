import { beforeEach, describe, expect, it, vi } from "vitest";

const transactionMock = vi.hoisted(() => ({
  $queryRaw: vi.fn(),
  tutorApplication: {
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  user: {
    update: vi.fn(),
  },
  authorizationAudit: {
    create: vi.fn(),
  },
}));

const prismaMock = vi.hoisted(() => ({
  $transaction: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({ prisma: prismaMock }));

import {
  reviewTutorApplication,
  submitTutorApplication,
} from "./tutor-application.service";

const applicantId = "ck1234567890abcdefghijkl";
const reviewerId = "ck1234567890abcdefghijklm";

describe("tutor application service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(
      (callback: (tx: typeof transactionMock) => unknown) =>
        callback(transactionMock),
    );
  });

  it("creates an application for an eligible student", async () => {
    transactionMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: applicantId,
          email: "student@student.wethinkcode.co.za",
          role: "STUDENT",
        },
      ]);
    transactionMock.tutorApplication.findFirst.mockResolvedValue(null);
    transactionMock.tutorApplication.create.mockResolvedValue({
      id: "application-id",
      status: "PENDING",
    });

    await expect(
      submitTutorApplication(
        applicantId,
        "I would like to help students understand coding concepts.",
      ),
    ).resolves.toMatchObject({ id: "application-id", status: "PENDING" });
    expect(transactionMock.tutorApplication.create).toHaveBeenCalledOnce();
  });

  it("prevents a second pending application", async () => {
    transactionMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: applicantId,
          email: "student@student.wethinkcode.co.za",
          role: "STUDENT",
        },
      ]);
    transactionMock.tutorApplication.findFirst.mockResolvedValue({
      status: "PENDING",
    });

    await expect(
      submitTutorApplication(
        applicantId,
        "A sufficiently long application statement.",
      ),
    ).rejects.toMatchObject({ status: 409 });
    expect(transactionMock.tutorApplication.create).not.toHaveBeenCalled();
  });

  it.each([
    ["staff email", "staff@wethinkcode.co.za", "STUDENT"],
    ["non-student role", "student@student.wethinkcode.co.za", "PEER_TUTOR"],
  ])("rejects an ineligible applicant with %s", async (_label, email, role) => {
    transactionMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: applicantId, email, role }]);

    await expect(
      submitTutorApplication(
        applicantId,
        "I would like to help students understand coding concepts.",
      ),
    ).rejects.toMatchObject({ status: 403 });
    expect(transactionMock.tutorApplication.create).not.toHaveBeenCalled();
  });

  it("promotes an approved applicant, invalidates sessions, and audits both changes", async () => {
    transactionMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: "application-id",
          applicantId,
          status: "PENDING",
        },
      ])
      .mockResolvedValueOnce([
        {
          id: applicantId,
          email: "student@student.wethinkcode.co.za",
          role: "STUDENT",
        },
      ]);
    transactionMock.tutorApplication.update.mockResolvedValue({
      id: "application-id",
      applicantId,
      status: "APPROVED",
      reviewedAt: new Date("2026-01-01T00:00:00Z"),
    });

    await reviewTutorApplication("application-id", reviewerId, "APPROVED");

    expect(transactionMock.user.update).toHaveBeenCalledWith({
      where: { id: applicantId },
      data: {
        role: "PEER_TUTOR",
        sessionVersion: { increment: 1 },
      },
    });
    expect(transactionMock.authorizationAudit.create).toHaveBeenCalledTimes(2);
  });

  it("records a rejection without changing the applicant's role", async () => {
    transactionMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: "application-id",
          applicantId,
          status: "PENDING",
        },
      ]);
    transactionMock.tutorApplication.update.mockResolvedValue({
      id: "application-id",
      applicantId,
      status: "REJECTED",
      reviewedAt: new Date("2026-01-01T00:00:00Z"),
    });

    await reviewTutorApplication("application-id", reviewerId, "REJECTED");

    expect(transactionMock.user.update).not.toHaveBeenCalled();
    expect(transactionMock.authorizationAudit.create).toHaveBeenCalledOnce();
  });
});
