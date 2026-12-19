import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  findUnique: vi.fn(),
  update: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findUnique: mocks.findUnique,
      update: mocks.update,
    },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import { completeOnboardingAction } from "./actions";

describe("completeOnboardingAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.findUnique.mockResolvedValue({ id: "student-id" });
    mocks.update.mockResolvedValue({ id: "student-id" });
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });
  });

  it("saves a provided public avatar for a new student account", async () => {
    const formData = new FormData();
    formData.set("name", "Student");
    formData.set("avatarKey", "hacker");
    formData.set("campus", "OTHER");
    formData.set("campusOther", "West Campus");
    formData.set("linkedinUrl", "https://www.linkedin.com/in/student");
    formData.set("interestingFact", "I enjoy solving Rubik's cubes.");

    await expect(completeOnboardingAction({}, formData)).rejects.toThrow(
      "redirect:/dashboard",
    );

    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: "Student",
          avatarKey: "hacker",
          campus: "OTHER",
          campusOther: "West Campus",
          linkedinUrl: "https://www.linkedin.com/in/student",
          interestingFact: "I enjoy solving Rubik's cubes.",
          onboardingComplete: true,
        },
      }),
    );
  });

  it("rejects avatar keys without a public image", async () => {
    const formData = new FormData();
    formData.set("name", "Student");
    formData.set("avatarKey", "student-blue");
    formData.set("campus", "ROSEBANK");

    const result = await completeOnboardingAction({}, formData);

    expect(result.error).toBe(
      "Check your name, avatar, campus, LinkedIn URL, and interesting fact. Enter a campus name if you choose Other.",
    );
    expect(mocks.update).not.toHaveBeenCalled();
  });
});
