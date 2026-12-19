import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  redirect: vi.fn(),
  findUsers: vi.fn(),
  findProblems: vi.fn(),
  findLatestSheet: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: { findMany: mocks.findUsers },
    problem: { findMany: mocks.findProblems },
    contributionLog: { findFirst: mocks.findLatestSheet },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/components/contributions/contribution-list", () => ({
  ContributionList: ({
    currentUserId,
    role,
    students,
    tutors,
    problems,
  }: {
    currentUserId: string;
    role: string;
    students: { id: string }[];
    tutors: { id: string }[];
    problems: { id: string }[];
  }) => (
    <div
      data-current-user-id={currentUserId}
      data-role={role}
      data-students={students.map(({ id }) => id).join(",")}
      data-tutors={tutors.map(({ id }) => id).join(",")}
      data-problems={problems.map(({ id }) => id).join(",")}
    />
  ),
}));

import ContributionsPage from "./page";

describe("ContributionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "admin-id",
      role: "ADMIN",
      sessionVersion: 0,
    });
    mocks.findUsers.mockResolvedValue([{ id: "person-id" }]);
    mocks.findProblems.mockResolvedValue([{ id: "problem-id" }]);
    mocks.findLatestSheet.mockResolvedValue(null);
  });

  it("renders all-log filters and available problem choices", async () => {
    const page = await ContributionsPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Contribution logs");
    expect(html).toContain('data-current-user-id="admin-id"');
    expect(html).toContain('data-role="ADMIN"');
    expect(html).toContain('data-students="person-id"');
    expect(html).toContain('data-tutors="person-id"');
    expect(html).toContain('data-problems="problem-id"');
    expect(mocks.findUsers).toHaveBeenCalledTimes(2);
    expect(mocks.findProblems).toHaveBeenCalled();
  });

  it("loads tutor and student choices according to the current role", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });

    const page = await ContributionsPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain('data-role="STUDENT"');
    expect(html).toContain('data-students=""');
    expect(html).toContain('data-tutors="person-id"');
    expect(mocks.findUsers).toHaveBeenCalledTimes(1);
    expect(mocks.findUsers).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          role: {
            in: ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"],
          },
        },
      }),
    );
  });

  it("provides tutors a download for their latest monthly sheet", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "tutor-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });
    mocks.findLatestSheet.mockResolvedValue({
      sessionDate: new Date("2026-12-14T00:00:00.000Z"),
    });

    const page = await ContributionsPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Monthly Word log sheet");
    expect(html).toContain("Download latest sheet (2026-12)");
    expect(html).toContain("Generate and download");
  });

  it("redirects unauthenticated users to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(ContributionsPage()).rejects.toThrow("redirect:/sign-in");
    expect(mocks.findUsers).not.toHaveBeenCalled();
  });
});
