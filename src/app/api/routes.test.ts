import { beforeEach, describe, expect, it, vi } from "vitest";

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
  runPytest: vi.fn(),
  resolveContribution: vi.fn(),
  calculateLeaderboard: vi.fn(),
  checkDatabaseConnection: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => sessionMock);
vi.mock("@/lib/db/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/auth/otp.service", () => ({
  requestOtp: serviceMock.requestOtp,
}));
vi.mock("@/lib/services/submission.service", () => ({
  createSubmission: serviceMock.createSubmission,
  saveGradingResult: serviceMock.saveGradingResult,
}));
vi.mock("@/lib/services/grading.service", () => ({
  runPytest: serviceMock.runPytest,
}));
vi.mock("@/lib/services/contribution.service", () => ({
  resolveContribution: serviceMock.resolveContribution,
}));
vi.mock("@/lib/services/leaderboard.service", () => ({
  calculateLeaderboard: serviceMock.calculateLeaderboard,
}));
vi.mock("@/lib/db/health", () => ({
  checkDatabaseConnection: serviceMock.checkDatabaseConnection,
}));

import { POST as otpRequest } from "./auth/otp/request/route";
import {
  GET as contributionList,
  POST as contributionCreate,
} from "./contributions/route";
import { PATCH as contributionVerify } from "./contributions/[id]/verify/route";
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
import { GET as databaseHealth } from "./health/database/route";

const id = "ck1234567890abcdefghijkl";
const otherId = "ck1234567890abcdefghijklm";
const student = {
  id,
  email: "student@wethinkcode.co.za",
  role: "STUDENT" as const,
  sessionVersion: 0,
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

  it("updates the current avatar", async () => {
    prismaMock.user.update.mockResolvedValue({
      id,
      avatarKey: "student-1",
    });
    const response = await avatarUpdate(
      request("/api/me/avatar", "PATCH", {
        avatarKey: "student-1",
      }),
    );
    await expectOk(response);
    expect(prismaMock.user.update).toHaveBeenCalled();
  });

  it("lists problems", async () => {
    prismaMock.problem.findMany.mockResolvedValue([]);
    const response = await problemList(request("/api/problems"));
    await expectOk(response);
    expect(prismaMock.problem.findMany).toHaveBeenCalled();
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
    serviceMock.createSubmission.mockResolvedValue({
      problem: {
        id,
        pointValue: 10,
        hiddenTestCode: "test",
      },
      submission: { id: otherId },
    });
    serviceMock.runPytest.mockResolvedValue({
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: "",
    });
    serviceMock.saveGradingResult.mockResolvedValue({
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
    expect(serviceMock.runPytest).toHaveBeenCalled();
    expect(serviceMock.saveGradingResult).toHaveBeenCalled();
  });

  it("rejects invalid submission code", async () => {
    const response = await problemSubmit(
      request(`/api/problems/${id}/submit`, "POST", {
        code: "",
      }),
      context({ id }),
    );
    await expectBadRequest(response);
    expect(serviceMock.createSubmission).not.toHaveBeenCalled();
    expect(serviceMock.runPytest).not.toHaveBeenCalled();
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

  it("lists contribution logs", async () => {
    prismaMock.contributionLog.findMany.mockResolvedValue([]);
    const response = await contributionList(
      request("/api/contributions"),
    );
    await expectOk(response);
    expect(prismaMock.contributionLog.findMany).toHaveBeenCalled();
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
      status: "PENDING",
    });
    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        studentId: otherId,
        durationMinutes: 30,
        summary: "Helped with a coding problem.",
      }),
    );
    await expectOk(response, 201);
    expect(prismaMock.contributionLog.create).toHaveBeenCalled();
  });

  it("rejects invalid contribution fields", async () => {
    sessionMock.getSessionUser.mockResolvedValue({
      ...student,
      role: "PEER_TUTOR",
    });
    const response = await contributionCreate(
      request("/api/contributions", "POST", {
        studentId: otherId,
        durationMinutes: 2,
        summary: "Too short",
      }),
    );
    await expectBadRequest(response);
    expect(prismaMock.contributionLog.create).not.toHaveBeenCalled();
  });

  it("verifies a contribution log", async () => {
    serviceMock.resolveContribution.mockResolvedValue({
      id,
      status: "VERIFIED",
    });
    const response = await contributionVerify(
      request(`/api/contributions/${id}/verify`, "PATCH", {
        status: "VERIFIED",
      }),
      context({ id }),
    );
    await expectOk(response);
    expect(serviceMock.resolveContribution).toHaveBeenCalled();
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
      content: "Can someone explain the approach?",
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

  it("reads a forum post", async () => {
    prismaMock.forumPost.findUnique.mockResolvedValue({
      id,
      title: "How should I approach this?",
      content: "Can someone explain the approach?",
      problemId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      author: { id, name: "Student", role: "STUDENT" },
      replies: [],
    });
    const response = await forumPostDetail(
      request(`/api/forum/posts/${id}`),
      context({ id }),
    );
    await expectOk(response);
    expect(prismaMock.forumPost.findUnique).toHaveBeenCalled();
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

  it("checks database health", async () => {
    const response = await databaseHealth();
    await expectOk(response);
    expect(serviceMock.checkDatabaseConnection).toHaveBeenCalled();
  });
});
