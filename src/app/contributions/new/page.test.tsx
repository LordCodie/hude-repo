import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  redirect: vi.fn(),
  findStudents: vi.fn(),
  findProblems: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
  hasRole: (
    user: { role: string },
    roles: readonly string[],
  ) => roles.includes(user.role),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: { findMany: mocks.findStudents },
    problem: { findMany: mocks.findProblems },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/components/contributions/contribution-create-form", () => ({
  ContributionCreateForm: ({
    currentUserId,
    students,
    problems,
  }: {
    currentUserId: string;
    students: { id: string }[];
    problems: { id: string }[];
  }) => (
    <div
      data-current-user-id={currentUserId}
      data-students={students.map(({ id }) => id).join(",")}
      data-problems={problems.map(({ id }) => id).join(",")}
    />
  ),
}));

import NewContributionPage from "./page";

describe("NewContributionPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "tutor-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });
    mocks.findStudents.mockResolvedValue([{ id: "student-id" }]);
    mocks.findProblems.mockResolvedValue([{ id: "problem-id" }]);
  });

  it("renders the form for a tutor with student and problem choices", async () => {
    const page = await NewContributionPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Log tutoring assistance");
    expect(html).toContain(
      "send your official log sheet directly to your supervisor",
    );
    expect(html).toContain("Only IDC may approve it.");
    expect(html).toContain('data-current-user-id="tutor-id"');
    expect(html).toContain('data-students="student-id"');
    expect(html).toContain('data-problems="problem-id"');
    expect(mocks.findStudents).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          role: "STUDENT",
          id: { not: "tutor-id" },
        },
      }),
    );
    expect(mocks.findProblems).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { archived: false },
      }),
    );
  });

  it("redirects unauthenticated users to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(NewContributionPage()).rejects.toThrow(
      "redirect:/sign-in",
    );
    expect(mocks.findStudents).not.toHaveBeenCalled();
  });

  it("redirects students to the dashboard", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(NewContributionPage()).rejects.toThrow(
      "redirect:/dashboard",
    );
    expect(mocks.findStudents).not.toHaveBeenCalled();
  });
});
