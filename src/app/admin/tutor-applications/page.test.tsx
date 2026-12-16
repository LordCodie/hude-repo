import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  findMany: vi.fn(),
  useRouter: vi.fn(() => ({ refresh: vi.fn() })),
  redirect: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    tutorApplication: { findMany: mocks.findMany },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
  useRouter: mocks.useRouter,
}));

import AdminTutorApplicationsPage from "./page";

describe("AdminTutorApplicationsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "admin-id",
      role: "ADMIN",
    });
    mocks.findMany.mockResolvedValue([
      {
        id: "application-id",
        statement: "I would like to help other students learn programming.",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
        applicant: {
          name: "Student Name",
          email: "student@student.wethinkcode.co.za",
        },
      },
    ]);
  });

  it("lists pending applications for administrators", async () => {
    const page = await AdminTutorApplicationsPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Peer tutor applications");
    expect(html).toContain("Student Name");
    expect(html).toContain("student@student.wethinkcode.co.za");
    expect(html).toContain("Approve as peer tutor");
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
      }),
    );
  });

  it("renders a clear empty state", async () => {
    mocks.findMany.mockResolvedValue([]);

    const page = await AdminTutorApplicationsPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("No applications to review");
  });

  it("redirects signed-out visitors", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(AdminTutorApplicationsPage()).rejects.toThrow(
      "REDIRECT:/sign-in",
    );
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("redirects non-administrators", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
    });

    await expect(AdminTutorApplicationsPage()).rejects.toThrow(
      "REDIRECT:/dashboard",
    );
    expect(mocks.findMany).not.toHaveBeenCalled();
  });
});
