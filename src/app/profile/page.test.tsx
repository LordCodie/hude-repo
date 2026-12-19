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
    campus,
    linkedinUrl,
    interestingFact,
  }: {
    name: string;
    campus: string | null;
    linkedinUrl: string | null;
    interestingFact: string | null;
  }) => (
    <div
      data-name={name}
      data-campus={campus}
      data-linkedin-url={linkedinUrl}
      data-interesting-fact={interestingFact}
    />
  ),
}));
vi.mock("@/components/profile/user-avatar", () => ({
  UserAvatar: ({
    avatarKey,
  }: {
    avatarKey: string | null;
  }) => <div data-avatar-key={avatarKey} />,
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
      avatarKey: "bear",
      campus: "OTHER",
      campusOther: "West Campus",
      linkedinUrl: "https://www.linkedin.com/in/student",
      interestingFact: "I enjoy solving Rubik's cubes.",
      points: 25,
      onboardingComplete: true,
    });
  });

  it("renders profile details and the selected avatar", async () => {
    const page = await ProfilePage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Student");
    expect(html).toContain("student@wethinkcode.co.za");
    expect(html).toContain("Student");
    expect(html).toContain("25");
    expect(html).toContain("West Campus");
    expect(html).toContain('href="https://www.linkedin.com/in/student"');
    expect(html).toContain("View LinkedIn profile");
    expect(html).toContain("I enjoy solving Rubik&#x27;s cubes.");
    expect(html).toContain('data-name="Student"');
    expect(html).toContain('data-campus="OTHER"');
    expect(html).toContain(
      'data-linkedin-url="https://www.linkedin.com/in/student"',
    );
    expect(html).toContain(
      "data-interesting-fact=\"I enjoy solving Rubik&#x27;s cubes.\"",
    );
    expect(html).toContain('data-avatar-key="bear"');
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
