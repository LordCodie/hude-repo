import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  redirect: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: { findUnique: mocks.findUnique },
    tutorApplication: { findFirst: mocks.findFirst },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import TutorApplicationPage from "./page";

describe("TutorApplicationPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
    });
    mocks.findUnique.mockResolvedValue({
      email: "student@student.wethinkcode.co.za",
      role: "STUDENT",
    });
    mocks.findFirst.mockResolvedValue(null);
  });

  it("renders the application form for an eligible student", async () => {
    const page = await TutorApplicationPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Apply to become a peer tutor");
    expect(html).toContain("Why would you like to become a peer tutor?");
    expect(html).toContain("Review application");
  });

  it("shows pending status instead of another application form", async () => {
    mocks.findFirst.mockResolvedValue({
      status: "PENDING",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    const page = await TutorApplicationPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Your application is under review");
    expect(html).not.toContain("Review application");
  });

  it("allows a student to reapply after rejection", async () => {
    mocks.findFirst.mockResolvedValue({
      status: "REJECTED",
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });

    const page = await TutorApplicationPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("You may submit a new application");
    expect(html).toContain("Review application");
  });

  it("explains that staff email accounts are not eligible", async () => {
    mocks.findUnique.mockResolvedValue({
      email: "staff@wethinkcode.co.za",
      role: "STUDENT",
    });

    const page = await TutorApplicationPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("This application is for current students");
    expect(html).not.toContain("Review application");
  });

  it("redirects signed-out visitors to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(TutorApplicationPage()).rejects.toThrow("REDIRECT:/sign-in");
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });
});
