import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import {
  getProfile,
  updateAvatar,
  updateProfile,
} from "./profile.service";

describe("profile service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns only public profile fields", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-id",
      name: "Student",
      email: "student@wethinkcode.co.za",
      role: "STUDENT",
      avatarKey: "bear",
      points: 25,
      onboardingComplete: true,
      sessionVersion: 99,
    });

    await getProfile("user-id");

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.not.objectContaining({
          sessionVersion: true,
        }),
      }),
    );
  });

  it("updates a display name", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-id",
      name: "Updated",
    });

    await updateProfile("user-id", { name: "Updated" });

    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: "Updated" },
      }),
    );
  });

  it("clears the custom campus when selecting a listed campus", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-id",
      campus: "ROSEBANK",
      campusOther: null,
    });

    await updateProfile("user-id", { campus: "ROSEBANK" });

    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          campus: "ROSEBANK",
          campusOther: null,
        },
      }),
    );
  });

  it("updates or clears a LinkedIn profile URL", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-id",
      linkedinUrl: null,
    });

    await updateProfile("user-id", { linkedinUrl: null });

    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { linkedinUrl: null },
      }),
    );
  });

  it("updates an interesting fact and preserves empty-value clearing", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-id",
      interestingFact: null,
    });

    await updateProfile("user-id", { interestingFact: null });

    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { interestingFact: null },
      }),
    );
  });

  it("updates an avatar", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-id",
      avatarKey: "panda",
    });

    await updateAvatar("user-id", "panda");

    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { avatarKey: "panda" },
      }),
    );
  });
});
