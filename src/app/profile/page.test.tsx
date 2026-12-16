import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireSessionUser: vi.fn(),
  getProfile: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/require-session", () => ({
  requireSessionUser: mocks.requireSessionUser,
}));

vi.mock("@/lib/services/profile.service", () => ({
  getProfile: mocks.getProfile,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/components/profile/profile-form", () => ({
  ProfileForm: ({
    name,
    role,
  }: {
    name: string;
    role: string;
  }) => (
    <div data-name={name} data-role={role} />
  ),
}));

import ProfilePage from "./page";

describe("ProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.getProfile.mockResolvedValue({
      id: "user-id",
      name: "Student",
      email: "student@wethinkcode.co.za",
      role: "STUDENT",
      avatarKey: "student-blue",
      points: 25,
      onboardingComplete: true,
    });
  });

  it("renders profile details and role-aware form props", async () => {
    const page = await ProfilePage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Student");
    expect(html).toContain("student@wethinkcode.co.za");
    expect(html).toContain("Student");
    expect(html).toContain("25");
    expect(html).toContain('data-name="Student"');
    expect(html).toContain('data-role="STUDENT"');
  });

  it("redirects a missing profile to sign-in", async () => {
    const missing = new Error("User not found");
    missing.name = "AppError";
    Object.assign(missing, { status: 404 });
    mocks.getProfile.mockRejectedValue(missing);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(ProfilePage()).rejects.toThrow("redirect:/sign-in");
  });
});
