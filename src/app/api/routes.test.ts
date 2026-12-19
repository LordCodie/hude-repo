import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";

const sessionMock = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  hasRole: vi.fn(
    (
      user: { role: string },
      roles: readonly string[],
    ) => roles.includes(user.role),
  ),
}));

const prismaMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  problem: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  submission: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  contributionLog: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
  },
  forumPost: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  discussionReply: {
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  authorizationAudit: {
    create: vi.fn(),
  },
  $transaction: vi.fn(),
  $queryRaw: vi.fn(),
}));

const serviceMock = vi.hoisted(() => ({
  requestOtp: vi.fn(),
  createSubmission: vi.fn(),
  saveGradingResult: vi.fn(),
  submitProblem: vi.fn(),
  runPytest: vi.fn(),
  calculateLeaderboard: vi.fn(),
  checkDatabaseConnection: vi.fn(),
  submitTutorApplication: vi.fn(),
  reviewTutorApplication: vi.fn(),
  createContributionSheet: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => sessionMock);
vi.mock("@/lib/db/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/auth/otp.service", () => ({
  requestOtp: serviceMock.requestOtp,
}));
vi.mock("@/lib/services/submission.service", () => ({
  createSubmission: serviceMock.createSubmission,
  saveGradingResult: serviceMock.saveGradingResult,
  submitProblem: serviceMock.submitProblem,
}));
vi.mock("@/lib/services/grading.service", () => ({
  runPytest: serviceMock.runPytest,
}));
vi.mock("@/lib/services/leaderboard.service", () => ({
  calculateLeaderboard: serviceMock.calculateLeaderboard,
}));
vi.mock("@/lib/services/tutor-application.service", () => ({
  submitTutorApplication: serviceMock.submitTutorApplication,
  reviewTutorApplication: serviceMock.reviewTutorApplication,
}));
vi.mock("@/lib/db/health", () => ({
  checkDatabaseConnection: serviceMock.checkDatabaseConnection,
}));
vi.mock("@/lib/services/contribution-sheet.service", () => ({
  createContributionSheet: serviceMock.createContributionSheet,
}));

import { POST as otpRequest } from "./auth/otp/request/route";
import {
  GET as contributionList,
  POST as contributionCreate,
} from "./contributions/route";
import { GET as contributionSheetDownload } from "./contributions/sheet/route";
import { GET as forumPostList, POST as forumPostCreate } from "./forum/posts/route";
import {
  GET as forumPostDetail,
  PATCH as forumPostUpdate,
  DELETE as forumPostDelete,
} from "./forum/posts/[id]/route";
import { POST as forumReplyCreate } from "./forum/posts/[id]/replies/route";
import {
  PATCH as forumReplyUpdate,
  DELETE as forumReplyDelete,
} from "./forum/posts/[id]/replies/[replyId]/route";
import { GET as leaderboard } from "./leaderboard/route";
import { GET as profile, PATCH as profileUpdate } from "./me/route";
import { PATCH as avatarUpdate } from "./me/avatar/route";
import {
  GET as problemList,
  POST as problemCreate,
} from "./problems/route";
import {
  GET as problemDetail,
  PATCH as problemUpdate,
} from "./problems/[id]/route";
import { POST as problemSubmit } from "./problems/[id]/submit/route";
import {
  GET as submissionList,
} from "./submissions/route";
import { GET as submissionDetail } from "./submissions/[id]/route";
import { PATCH as adminRoleUpdate } from "./admin/users/[id]/role/route";
import { PATCH as tutorApplicationReview } from "./admin/tutor-applications/[id]/route";
import { POST as tutorApplicationSubmit } from "./tutor-applications/route";
import { GET as databaseHealth } from "./health/database/route";

const id = "ck1234567890abcdefghijkl";
const otherId = "ck1234567890abcdefghijklm";
const student = {
  id,
  email: "student@wethinkcode.co.za",
  role: "STUDENT" as const,
  sessionVersion: 0,
};
const validContribution = {
  studentId: otherId,
  sessionDate: "2026-12-14",
  timeIn: "08:00",
  timeOut: "08:30",
  summary: "Helped with a coding problem.",
};
const admin = {
  ...student,
  id: otherId,
  role: "ADMIN" as const,
};

function request(
  path: string,
  method = "GET",
  body?: unknown,
) {
  return new Request(`http://localhost${path}`, {
    method,
    ...(body
      ? {
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
}

function context<T extends Record<string, string>>(params: T) {
  return { params: Promise.resolve(params) };
}

async function expectOk(response: Response, status = 200) {
  expect(response.status).toBe(status);
  expect(await response.json()).toBeDefined();
}

async function expectBadRequest(response: Response) {
  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: "Invalid request",
    code: "VALIDATION_ERROR",
  });
}

describe("API endpoint operations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionMock.getSessionUser.mockResolvedValue(student);
    serviceMock.requestOtp.mockResolvedValue({ code: "123456" });
    serviceMock.checkDatabaseConnection.mockResolvedValue(undefined);
  });

  it("requests an OTP", async () => {
    const response = await otpRequest(
      request("/api/auth/otp/request", "POST", {
        email: "student@wethinkcode.co.za",
      }),
    );
    await expectOk(response);
    expect(serviceMock.requestOtp).toHaveBeenCalled();
  });

  it("rejects malformed JSON before OTP delivery", async () => {
    const response = await otpRequest(
      new Request("http://localhost/api/auth/otp/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{",
      }),
    );
    await expectBadRequest(response);
    expect(serviceMock.requestOtp).not.toHaveBeenCalled();
  });

  it("rejects invalid OTP email fields", async () => {
    const response = await otpRequest(
      request("/api/auth/otp/request", "POST", {
        email: "student@example.com",
      }),
    );
    await expectBadRequest(response);
    expect(serviceMock.requestOtp).not.toHaveBeenCalled();
  });

  it("returns 401 for an unauthenticated profile request", async () => {
    sessionMock.getSessionUser.mockResolvedValue(null);

    const response = await profile();

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      code: "UNAUTHENTICATED",
    });
  });

  it.each([
    [
      "profile update",
      () =>
        profileUpdate(
          request("/api/me", "PATCH", { name: "Updated" }),
        ),
    ],
    [
      "avatar update",
      () =>
        avatarUpdate(
          request("/api/me/avatar", "PATCH", {
            avatarKey: "student-1",
          }),
        ),
    ],
    [
      "submission list",
      () => submissionList(request("/api/submissions")),
    ],
    [
      "submission detail",
      () =>
        submissionDetail(
          request(`/api/submissions/${otherId}`),
          context({ id: otherId }),
        ),
    ],
    [
      "contribution create",
      () =>
        contributionCreate(
          request("/api/contributions", "POST", {
            ...validContribution,
          }),
        ),
    ],
    [
      "problem submit",
      () =>
        problemSubmit(
          request(`/api/problems/${id}/submit`, "POST", {
            code: "def add(a, b): return a + b",
          }),
          context({ id }),
        ),
    ],
    [
      "forum post create",
      () =>
        forumPostCreate(
          request("/api/forum/posts", "POST", {
            title: "How should I approach this?",
            content: "Can someone explain the approach?",
          }),
        ),
    ],
    [
      "forum reply create",
      () =>
        forumReplyCreate(
          request(`/api/forum/posts/${id}/replies`, "POST", {
            content: "Consider the base case.",
          }),
          context({ id }),
        ),
    ],
  ])(
    "requires authentication for %s",
    async (_name, invoke) => {
      sessionMock.getSessionUser.mockResolvedValue(null);

      const response = await invoke();

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toMatchObject({
        code: "UNAUTHENTICATED",
      });
    },
  );

  it("allows public problem and forum reads without a session", async () => {
    sessionMock.getSessionUser.mockResolvedValue(null);
    prismaMock.problem.findMany.mockResolvedValue([]);
    prismaMock.forumPost.findMany.mockResolvedValue([]);

    const problemResponse = await problemList(
      request("/api/problems"),
    );
    const forumResponse = await forumPostList(
      request("/api/forum/posts"),
    );

    expect(problemResponse.status).toBe(200);
    expect(forumResponse.status).toBe(200);
  });

  it("returns 403 for a forbidden profile operation", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "STUDENT",
    });
    prismaMock.problem.findUnique.mockResolvedValue({ id });

    const response = await problemUpdate(
      request(`/api/problems/${id}`, "PATCH", { archived: true }),
      context({ id }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("rejects an OTP request with a missing email", async () => {
    const response = await otpRequest(
      request("/api/auth/otp/request", "POST", {}),
    );
    await expectBadRequest(response);
    expect(serviceMock.requestOtp).not.toHaveBeenCalled();
  });

  it("reads the current profile", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id,
      name: "Student",
      email: student.email,
      role: "STUDENT",
      avatarKey: null,
      points: 0,
      onboardingComplete: true,
    });
    const response = await profile();
    await expectOk(response);
    expect(prismaMock.user.findUnique).toHaveBeenCalled();
  });

  it("excludes internal fields from profile responses", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id,
      name: "Student",
      email: student.email,
      role: "STUDENT",
      avatarKey: null,
      points: 0,
      onboardingComplete: true,
      sessionVersion: 99,
      emailVerified: new Date(),
      passPoints: 10,
      contributionPoints: 20,
    });

    const response = await profile();

    await expectOk(response);
    const call = prismaMock.user.findUnique.mock.calls[0]?.[0];
    expect(call.select).not.toHaveProperty("sessionVersion");
    expect(call.select).not.toHaveProperty("emailVerified");
    expect(call.select).not.toHaveProperty("passPoints");
    expect(call.select).not.toHaveProperty("contributionPoints");
  });

  it("updates the current profile", async () => {
    prismaMock.user.update.mockResolvedValue({
      id,
      name: "Updated",
      email: student.email,
      role: "STUDENT",
      avatarKey: null,
      points: 0,
      onboardingComplete: true,
    });
    const response = await profileUpdate(
      request("/api/me", "PATCH", { name: "Updated" }),
    );
    await expectOk(response);
    expect(prismaMock.user.update).toHaveBeenCalled();
  });

  it("updates the current user's campus through the profile API", async () => {
    prismaMock.user.update.mockResolvedValue({
      id,
      campus: "OTHER",
      campusOther: "West Campus",
    });
    const response = await profileUpdate(
      request("/api/me", "PATCH", {
        campus: "OTHER",
        campusOther: "West Campus",
      }),
    );
    await expectOk(response);
    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          campus: "OTHER",
          campusOther: "West Campus",
        },
      }),
    );
  });

  it("updates the current user's LinkedIn profile through the profile API", async () => {
    prismaMock.user.update.mockResolvedValue({
      id,
      linkedinUrl: "https://www.linkedin.com/in/student",
    });
    const response = await profileUpdate(
      request("/api/me", "PATCH", {
        linkedinUrl: "https://www.linkedin.com/in/student",
      }),
    );
    await expectOk(response);
    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          linkedinUrl: "https://www.linkedin.com/in/student",
        },
      }),
    );
  });

  it("updates the current user's interesting fact through the profile API", async () => {
    prismaMock.user.update.mockResolvedValue({
      id,
      interestingFact: "I enjoy solving Rubik's cubes.",
    });
    const response = await profileUpdate(
      request("/api/me", "PATCH", {
        interestingFact: "I enjoy solving Rubik's cubes.",
      }),
    );
    await expectOk(response);
    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          interestingFact: "I enjoy solving Rubik's cubes.",
        },
      }),
    );
  });

  it("rejects unknown profile fields", async () => {
    const response = await profileUpdate(
      request("/api/me", "PATCH", {
        name: "Updated",
        role: "ADMIN",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("rejects an empty profile update", async () => {
    const response = await profileUpdate(
      request("/api/me", "PATCH", {}),
    );
    await expectBadRequest(response);
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("updates the current avatar", async () => {
    sessionMock.getSessionUser.mockResolvedValue(student);
    prismaMock.user.update.mockResolvedValue({
      id,
      avatarKey: "hacker",
    });
    const response = await avatarUpdate(
      request("/api/me/avatar", "PATCH", {
        avatarKey: "hacker",
      }),
    );
    await expectOk(response);
    expect(prismaMock.user.update).toHaveBeenCalled();
  });

  it("rejects avatar keys without a public image", async () => {
    const response = await avatarUpdate(
      request("/api/me/avatar", "PATCH", {
        avatarKey: "student-blue",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("lists problems", async () => {
    prismaMock.problem.findMany.mockResolvedValue([]);
    const response = await problemList(request("/api/problems"));
    await expectOk(response);
    expect(prismaMock.problem.findMany).toHaveBeenCalled();
  });

  it("handles a database unavailable error when listing problems", async () => {
    prismaMock.problem.findMany.mockRejectedValue(
      new Prisma.PrismaClientInitializationError(
        "private database connection details",
        "7.10.1",
        "retry",
      ),
    );

    const response = await problemList(request("/api/problems"));

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: "Service temporarily unavailable",
      code: "DEPENDENCY_UNAVAILABLE",
    });
  });

  it("rejects invalid problem query values", async () => {
    const response = await problemList(
      request("/api/problems?difficulty=IMPOSSIBLE"),
    );
    await expectBadRequest(response);
    expect(prismaMock.problem.findMany).not.toHaveBeenCalled();
  });

  it("rejects duplicate query keys", async () => {
    const response = await problemList(
      request("/api/problems?difficulty=EASY&difficulty=HARD"),
    );
    await expectBadRequest(response);
    expect(prismaMock.problem.findMany).not.toHaveBeenCalled();
  });

  it("creates a problem", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    prismaMock.problem.create.mockResolvedValue({
      id,
      title: "Add numbers",
      description: "Implement addition.",
      starterCode: "",
      difficulty: "EASY",
      pointValue: 10,
      archived: false,
      creatorId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const response = await problemCreate(
      request("/api/problems", "POST", {
        title: "Add numbers",
        description: "Implement addition.",
        starterCode: "",
        hiddenTestCode: "def test_add(): pass",
        difficulty: "EASY",
        pointValue: 10,
      }),
    );
    await expectOk(response, 201);
    expect(prismaMock.problem.create).toHaveBeenCalled();
  });

  it("rejects a problem with missing required fields", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    const response = await problemCreate(
      request("/api/problems", "POST", {
        title: "Add numbers",
        description: "Implement addition.",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.problem.create).not.toHaveBeenCalled();
  });

  it("reads a problem", async () => {
    prismaMock.problem.findUnique.mockResolvedValue({
      id,
      title: "Add numbers",
      description: "Implement addition.",
      starterCode: "",
      difficulty: "EASY",
      pointValue: 10,
      archived: false,
      creatorId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
      submissions: [],
    });
    const response = await problemDetail(
      request(`/api/problems/${id}`),
      context({ id }),
    );
    await expectOk(response);
    expect(prismaMock.problem.findUnique).toHaveBeenCalled();
  });

  it("excludes hidden tests from problem responses", async () => {
    prismaMock.problem.findUnique.mockResolvedValue({
      id,
      title: "Add numbers",
      description: "Implement addition.",
      starterCode: "",
      difficulty: "EASY",
      pointValue: 10,
      archived: false,
      creatorId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
      hiddenTestCode: "private test code",
      submissions: [],
    });

    const response = await problemDetail(
      request(`/api/problems/${id}`),
      context({ id }),
    );

    await expectOk(response);
    const call = prismaMock.problem.findUnique.mock.calls[0]?.[0];
    expect(call.select).not.toHaveProperty("hiddenTestCode");
  });

  it("rejects malformed problem route IDs", async () => {
    const response = await problemDetail(
      request("/api/problems/not-a-cuid"),
      context({ id: "not-a-cuid" }),
    );
    await expectBadRequest(response);
    expect(prismaMock.problem.findUnique).not.toHaveBeenCalled();
  });

  it("updates a problem", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    prismaMock.problem.findUnique.mockResolvedValue({ id });
    prismaMock.problem.update.mockResolvedValue({ id, archived: true });
    const response = await problemUpdate(
      request(`/api/problems/${id}`, "PATCH", { archived: true }),
      context({ id }),
    );
    await expectOk(response);
    expect(prismaMock.problem.update).toHaveBeenCalled();
  });

  it("submits a solution for grading", async () => {
    serviceMock.submitProblem.mockResolvedValue({
      id: otherId,
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: "",
    });
    const response = await problemSubmit(
      request(`/api/problems/${id}/submit`, "POST", {
        code: "def add(a, b): return a + b",
      }),
      context({ id }),
    );
    await expectOk(response);
    expect(serviceMock.submitProblem).toHaveBeenCalled();
  });

  it("rejects invalid submission code", async () => {
    const response = await problemSubmit(
      request(`/api/problems/${id}/submit`, "POST", {
        code: "",
      }),
      context({ id }),
    );
    await expectBadRequest(response);
    expect(serviceMock.submitProblem).not.toHaveBeenCalled();
  });

  it("rejects a submission with missing code", async () => {
    const response = await problemSubmit(
      request(`/api/problems/${id}/submit`, "POST", {}),
      context({ id }),
    );
    await expectBadRequest(response);
    expect(serviceMock.createSubmission).not.toHaveBeenCalled();
  });

  it("lists submissions", async () => {
    prismaMock.submission.findMany.mockResolvedValue([]);
    const response = await submissionList(request("/api/submissions"));
    await expectOk(response);
    expect(prismaMock.submission.findMany).toHaveBeenCalled();
  });

  it("reads a submission", async () => {
    prismaMock.submission.findUnique.mockResolvedValue({
      id: otherId,
      userId: id,
      code: "print('ok')",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: null,
      createdAt: new Date(),
      problem: { id, title: "Add numbers" },
    });
    const response = await submissionDetail(
      request(`/api/submissions/${otherId}`),
      context({ id: otherId }),
    );
    await expectOk(response);
    expect(prismaMock.submission.findUnique).toHaveBeenCalled();
  });

  it("does not expose submission user or internal fields", async () => {
    prismaMock.submission.findUnique.mockResolvedValue({
      id: otherId,
      userId: id,
      code: "print('ok')",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: null,
      createdAt: new Date(),
      problem: { id, title: "Add numbers" },
      sessionVersion: 99,
    });

    const response = await submissionDetail(
      request(`/api/submissions/${otherId}`),
      context({ id: otherId }),
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).not.toHaveProperty("userId");
    const call = prismaMock.submission.findUnique.mock.calls[0]?.[0];
    expect(call.select).toHaveProperty("userId", true);
    expect(call.select).not.toHaveProperty("sessionVersion");
  });

  it("rejects reading another user's submission", async () => {
    prismaMock.submission.findUnique.mockResolvedValue({
      id: otherId,
      userId: otherId,
      code: "print('private')",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: null,
      createdAt: new Date(),
      problem: { id, title: "Add numbers" },
    });

    const response = await submissionDetail(
      request(`/api/submissions/${otherId}`),
      context({ id: otherId }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("lists contribution logs", async () => {
    prismaMock.contributionLog.findMany.mockResolvedValue([]);
    const response = await contributionList(
      request("/api/contributions"),
    );
    await expectOk(response);
    expect(prismaMock.contributionLog.findMany).toHaveBeenCalled();
  });

  it("does not accept in-app contribution approval status filters", async () => {
    const response = await contributionList(
      request("/api/contributions?status=VERIFIED"),
    );

    await expectBadRequest(response);
    expect(prismaMock.contributionLog.findMany).not.toHaveBeenCalled();
  });

  it("excludes internal contribution fields", async () => {
    prismaMock.contributionLog.findMany.mockResolvedValue([
      {
        id,
        tutorId: id,
        studentId: id,
        problemId: null,
        sessionDate: new Date("2026-12-14T00:00:00.000Z"),
        timeIn: "08:00",
        timeOut: "08:30",
        durationMinutes: 30,
        summary: "Helped.",
        proof: null,
        createdAt: new Date(),
        sessionVersion: 99,
      },
    ]);

    const response = await contributionList(
      request("/api/contributions"),
    );

    await expectOk(response);
    const call = prismaMock.contributionLog.findMany.mock.calls[0]?.[0];
    expect(call.select).toHaveProperty("sessionDate", true);
    expect(call.select).toHaveProperty("timeIn", true);
    expect(call.select).toHaveProperty("timeOut", true);
    expect(call.select).not.toHaveProperty("sessionVersion");
    expect(call.select).not.toHaveProperty("status");
    expect(call.select).not.toHaveProperty("verifierId");
    expect(call.select).not.toHaveProperty("verifiedAt");
    expect(call.select).not.toHaveProperty("pointsAwarded");
  });

  it("rejects reading another user's contribution logs", async () => {
    const response = await contributionList(
      request(
        `/api/contributions?studentId=${otherId}`,
      ),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(prismaMock.contributionLog.findMany).not.toHaveBeenCalled();
  });

  it("creates a contribution log", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    prismaMock.user.findUnique.mockResolvedValue({ id: otherId });
    prismaMock.contributionLog.create.mockResolvedValue({
      id: otherId,
      tutorId: id,
      studentId: otherId,
      durationMinutes: 30,
      summary: "Helped with a coding problem.",
    });
    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        ...validContribution,
      }),
    );
    await expectOk(response, 201);
    expect(prismaMock.contributionLog.create).toHaveBeenCalled();
    const call = prismaMock.contributionLog.create.mock.calls[0]?.[0];
    expect(call.data.status).toBe("PENDING");
    expect(call.data.sessionDate).toEqual(
      new Date("2026-12-14T00:00:00.000Z"),
    );
    expect(call.data.timeIn).toBe("08:00");
    expect(call.data.timeOut).toBe("08:30");
    expect(call.data.durationMinutes).toBe(30);
    expect(call.select).not.toHaveProperty("status");
    expect(call.select).not.toHaveProperty("verifierId");
    expect(call.select).not.toHaveProperty("pointsAwarded");
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: {
        id: otherId,
        role: "STUDENT",
      },
      select: { id: true },
    });
  });

  it("rejects logging assistance for yourself", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });

    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        ...validContribution,
        studentId: id,
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: "A tutor cannot log their own assistance",
    });
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.contributionLog.create).not.toHaveBeenCalled();
  });

  it("rejects an assisted account that is not a student", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    prismaMock.user.findUnique.mockResolvedValue(null);

    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        ...validContribution,
      }),
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: "Student not found",
    });
    expect(prismaMock.contributionLog.create).not.toHaveBeenCalled();
  });

  it("rejects invalid contribution fields", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        ...validContribution,
        timeIn: "07:59",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.contributionLog.create).not.toHaveBeenCalled();
  });

  it("does not accept a client-supplied contribution duration", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        ...validContribution,
        durationMinutes: 1,
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.contributionLog.create).not.toHaveBeenCalled();
  });

  it("rejects a contribution with missing required fields", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        studentId: otherId,
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.contributionLog.create).not.toHaveBeenCalled();
  });

  it("downloads the latest monthly contribution sheet for the current tutor", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    prismaMock.contributionLog.findFirst.mockResolvedValue({
      sessionDate: new Date("2026-12-14T00:00:00.000Z"),
    });
    prismaMock.contributionLog.findMany.mockResolvedValue([
      {
        sessionDate: new Date("2026-12-14T00:00:00.000Z"),
        timeIn: "08:00",
        timeOut: "08:30",
        durationMinutes: 30,
        summary: "Helped with a coding problem.",
        proof: null,
        student: { name: "Assisted Student" },
        problem: null,
      },
    ]);
    prismaMock.user.findUnique.mockResolvedValue({
      name: "Peer Tutor",
      role: "PEER_TUTOR",
    });
    serviceMock.createContributionSheet.mockResolvedValue(
      new Uint8Array([0x50, 0x4b]),
    );

    const response = await contributionSheetDownload(
      request("/api/contributions/sheet"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
    expect(response.headers.get("content-disposition")).toContain(
      "HuDe_Monthly_Evidence_Sheet_2026-12.docx",
    );
    expect(prismaMock.contributionLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          tutorId: id,
          sessionDate: {
            gte: new Date("2026-12-01T00:00:00.000Z"),
            lt: new Date("2027-01-01T00:00:00.000Z"),
          },
        }),
      }),
    );
    expect(serviceMock.createContributionSheet).toHaveBeenCalledWith(
      expect.objectContaining({
        month: "2026-12",
        tutor: { name: "Peer Tutor", role: "PEER_TUTOR" },
      }),
    );
  });

  it("rejects monthly sheet downloads for students", async () => {
    const response = await contributionSheetDownload(
      request("/api/contributions/sheet"),
    );

    expect(response.status).toBe(403);
    expect(prismaMock.contributionLog.findMany).not.toHaveBeenCalled();
  });

  it("reads the leaderboard", async () => {
    serviceMock.calculateLeaderboard.mockResolvedValue([]);
    const response = await leaderboard(request("/api/leaderboard"));
    await expectOk(response);
    expect(serviceMock.calculateLeaderboard).toHaveBeenCalled();
  });

  it("lists forum posts", async () => {
    prismaMock.forumPost.findMany.mockResolvedValue([]);
    const response = await forumPostList(request("/api/forum/posts"));
    await expectOk(response);
    expect(prismaMock.forumPost.findMany).toHaveBeenCalled();
  });

  it("creates a forum post", async () => {
    prismaMock.forumPost.create.mockResolvedValue({
      id,
      title: "How should I approach this?",
      content: "Could someone explain this?\n```python\nprint(1)\n```",
      problemId: null,
      createdAt: new Date(),
      author: { id, name: "Student", role: "STUDENT" },
    });
    const response = await forumPostCreate(
      request("/api/forum/posts", "POST", {
        title: "How should I approach this?",
        content: "Can someone explain the approach?",
      }),
    );
    await expectOk(response, 201);
    expect(prismaMock.forumPost.create).toHaveBeenCalled();
  });

  it("rejects invalid forum post fields", async () => {
    const response = await forumPostCreate(
      request("/api/forum/posts", "POST", {
        title: "x",
        content: "short",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.forumPost.create).not.toHaveBeenCalled();
  });

  it("rejects a forum post with missing required fields", async () => {
    const response = await forumPostCreate(
      request("/api/forum/posts", "POST", {
        title: "How should I approach this?",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.forumPost.create).not.toHaveBeenCalled();
  });

  it("reads a forum post", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({
      id,
      title: "How should I approach this?",
      content: "Could someone explain this?\n```python\nprint(1)\n```",
      problemId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      problem: null,
      author: { id, name: "Student", role: "STUDENT" },
      replies: [],
    });
    const response = await forumPostDetail(
      request(`/api/forum/posts/${id}`),
      context({ id }),
    );
    const body = await response.clone().json();
    await expectOk(response);
    expect(prismaMock.forumPost.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          replies: expect.objectContaining({
            orderBy: { createdAt: "asc" },
          }),
        }),
      }),
    );
    expect(body).toMatchObject({
      nudges: ["Prefer a hint or explanation over a complete solution."],
    });
  });

  it("updates a forum post", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({
      id,
      authorId: id,
    });
    prismaMock.forumPost.update.mockResolvedValue({ id, title: "Updated" });
    const response = await forumPostUpdate(
      request(`/api/forum/posts/${id}`, "PATCH", { title: "Updated" }),
      context({ id }),
    );
    await expectOk(response);
    expect(prismaMock.forumPost.update).toHaveBeenCalled();
  });

  it("rejects updating another user's forum post", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({
      id,
      authorId: otherId,
    });

    const response = await forumPostUpdate(
      request(`/api/forum/posts/${id}`, "PATCH", {
        title: "Not mine",
      }),
      context({ id }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(prismaMock.forumPost.update).not.toHaveBeenCalled();
  });

  it("deletes a forum post", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({
      id,
      authorId: id,
    });
    prismaMock.forumPost.delete.mockResolvedValue({ id });
    const response = await forumPostDelete(
      request(`/api/forum/posts/${id}`, "DELETE"),
      context({ id }),
    );
    await expectOk(response);
    expect(prismaMock.forumPost.delete).toHaveBeenCalled();
  });

  it("rejects deleting another user's forum post", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({
      id,
      authorId: otherId,
    });

    const response = await forumPostDelete(
      request(`/api/forum/posts/${id}`, "DELETE"),
      context({ id }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(prismaMock.forumPost.delete).not.toHaveBeenCalled();
  });

  it("creates a forum reply", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({ id });
    prismaMock.discussionReply.create.mockResolvedValue({
      id: otherId,
      content: "Consider the base case.",
      createdAt: new Date(),
      author: { id, name: "Student", role: "STUDENT" },
    });
    const response = await forumReplyCreate(
      request(`/api/forum/posts/${id}/replies`, "POST", {
        content: "Consider the base case.",
      }),
      context({ id }),
    );
    await expectOk(response, 201);
    expect(prismaMock.discussionReply.create).toHaveBeenCalled();
  });

  it("rejects malformed nested forum route IDs", async () => {
    const response = await forumReplyCreate(
      request(`/api/forum/posts/${id}/replies`, "POST", {
        content: "Consider the base case.",
      }),
      context({ id: "not-a-cuid" }),
    );
    await expectBadRequest(response);
    expect(prismaMock.forumPost.findUnique).not.toHaveBeenCalled();
  });

  it("rejects a forum reply with missing content", async () => {
    const response = await forumReplyCreate(
      request(`/api/forum/posts/${id}/replies`, "POST", {}),
      context({ id }),
    );
    await expectBadRequest(response);
    expect(prismaMock.discussionReply.create).not.toHaveBeenCalled();
  });

  it("updates a forum reply", async () => {
    prismaMock.discussionReply.findFirst.mockResolvedValue({
      id: otherId,
      authorId: id,
    });
    prismaMock.discussionReply.update.mockResolvedValue({
      id: otherId,
      content: "Updated hint.",
    });
    const response = await forumReplyUpdate(
      request(
        `/api/forum/posts/${id}/replies/${otherId}`,
        "PATCH",
        { content: "Updated hint." },
      ),
      context({ id, replyId: otherId }),
    );
    await expectOk(response);
    expect(prismaMock.discussionReply.update).toHaveBeenCalled();
  });

  it("allows a lead tutor to update another user's forum reply", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "LEAD_TUTOR",
    });
    prismaMock.discussionReply.findFirst.mockResolvedValue({
      id: otherId,
      authorId: otherId,
    });
    prismaMock.discussionReply.update.mockResolvedValue({
      id: otherId,
      content: "Updated hint by a lead tutor.",
    });

    const response = await forumReplyUpdate(
      request(
        `/api/forum/posts/${id}/replies/${otherId}`,
        "PATCH",
        { content: "Updated hint by a lead tutor." },
      ),
      context({ id, replyId: otherId }),
    );

    await expectOk(response);
    expect(prismaMock.discussionReply.update).toHaveBeenCalled();
  });

  it("rejects updating another user's forum reply", async () => {
    prismaMock.discussionReply.findFirst.mockResolvedValue({
      id: otherId,
      authorId: otherId,
    });

    const response = await forumReplyUpdate(
      request(
        `/api/forum/posts/${id}/replies/${otherId}`,
        "PATCH",
        { content: "Not my reply content." },
      ),
      context({ id, replyId: otherId }),
    );

    expect(response.status).toBe(403);
    expect(prismaMock.discussionReply.update).not.toHaveBeenCalled();
  });

  it("deletes a forum reply", async () => {
    prismaMock.discussionReply.findFirst.mockResolvedValue({
      id: otherId,
      authorId: id,
    });
    prismaMock.discussionReply.delete.mockResolvedValue({ id: otherId });
    const response = await forumReplyDelete(
      request(
        `/api/forum/posts/${id}/replies/${otherId}`,
        "DELETE",
      ),
      context({ id, replyId: otherId }),
    );
    await expectOk(response);
    expect(prismaMock.discussionReply.delete).toHaveBeenCalled();
  });

  it("rejects deleting another user's forum reply", async () => {
    prismaMock.discussionReply.findFirst.mockResolvedValue({
      id: otherId,
      authorId: otherId,
    });

    const response = await forumReplyDelete(
      request(
        `/api/forum/posts/${id}/replies/${otherId}`,
        "DELETE",
      ),
      context({ id, replyId: otherId }),
    );

    expect(response.status).toBe(403);
    expect(prismaMock.discussionReply.delete).not.toHaveBeenCalled();
  });

  it("updates a user role", async () => {
    sessionMock.getSessionUser.mockResolvedValue(admin);
    const tx = {
      $queryRaw: vi.fn()
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce([{ id, role: "STUDENT", email: student.email }])
        .mockResolvedValueOnce([{ id, email: student.email, role: "PEER_TUTOR" }]),
      authorizationAudit: {
        create: vi.fn().mockResolvedValue({ id: "audit-id" }),
      },
    };
    prismaMock.$transaction.mockImplementation(
      async (callback: (client: typeof tx) => unknown) =>
        callback(tx),
    );
    const response = await adminRoleUpdate(
      request(`/api/admin/users/${id}/role`, "PATCH", {
        role: "PEER_TUTOR",
      }),
      context({ id }),
    );
    await expectOk(response);
    expect(prismaMock.$transaction).toHaveBeenCalled();
  });

  it("rejects invalid administrator role values", async () => {
    sessionMock.getSessionUser.mockResolvedValue(admin);
    const response = await adminRoleUpdate(
      request(`/api/admin/users/${id}/role`, "PATCH", {
        role: "SUPER_ADMIN",
      }),
      context({ id }),
    );
    await expectBadRequest(response);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it("rejects an administrator role update with a missing role", async () => {
    sessionMock.getSessionUser.mockResolvedValue(admin);
    const response = await adminRoleUpdate(
      request(`/api/admin/users/${id}/role`, "PATCH", {}),
      context({ id }),
    );
    await expectBadRequest(response);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it("submits a validated tutor application for the signed-in user", async () => {
    serviceMock.submitTutorApplication.mockResolvedValue({
      id: "application-id",
      status: "PENDING",
    });

    const response = await tutorApplicationSubmit(
      request("/api/tutor-applications", "POST", {
        statement: "I would like to help students understand coding concepts.",
      }),
    );

    await expectOk(response, 201);
    expect(serviceMock.submitTutorApplication).toHaveBeenCalledWith(
      student.id,
      "I would like to help students understand coding concepts.",
    );
  });

  it("rejects a short tutor application before creating it", async () => {
    const response = await tutorApplicationSubmit(
      request("/api/tutor-applications", "POST", {
        statement: "Too short.",
      }),
    );

    await expectBadRequest(response);
    expect(serviceMock.submitTutorApplication).not.toHaveBeenCalled();
  });

  it("requires an administrator to review tutor applications", async () => {
    const response = await tutorApplicationReview(
      request(`/api/admin/tutor-applications/${id}`, "PATCH", {
        status: "APPROVED",
      }),
      context({ id }),
    );

    expect(response.status).toBe(403);
    expect(serviceMock.reviewTutorApplication).not.toHaveBeenCalled();
  });

  it("allows administrators to decide tutor applications", async () => {
    sessionMock.getSessionUser.mockResolvedValue(admin);
    serviceMock.reviewTutorApplication.mockResolvedValue({
      id: "application-id",
      status: "APPROVED",
    });

    const response = await tutorApplicationReview(
      request(`/api/admin/tutor-applications/${id}`, "PATCH", {
        status: "APPROVED",
      }),
      context({ id }),
    );

    await expectOk(response);
    expect(serviceMock.reviewTutorApplication).toHaveBeenCalledWith(
      id,
      admin.id,
      "APPROVED",
    );
  });

  it("checks database health", async () => {
    const response = await databaseHealth();
    await expectOk(response);
    expect(serviceMock.checkDatabaseConnection).toHaveBeenCalled();
  });

  it("returns a safe unavailable response when database health fails", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    serviceMock.checkDatabaseConnection.mockRejectedValue(
      new Error("private database connection details"),
    );

    const response = await databaseHealth();

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: "Database unavailable",
      code: "DEPENDENCY_UNAVAILABLE",
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
