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
      avatarKey: "student-blue",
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

  it("updates an avatar", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-id",
      avatarKey: "student-green",
    });

    await updateAvatar("user-id", "student-green");

    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { avatarKey: "student-green" },
      }),
    );
  });
});
