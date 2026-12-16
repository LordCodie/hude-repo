import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  updateProfile: vi.fn(),
  updateAvatar: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
  hasRole: (
    user: { role: string },
    roles: readonly string[],
  ) => roles.includes(user.role),
}));

vi.mock("@/lib/services/profile.service", () => ({
  updateProfile: mocks.updateProfile,
  updateAvatar: mocks.updateAvatar,
}));

vi.mock("next/cache", () => ({
  refresh: mocks.refresh,
}));

import {
  updateAvatarAction,
  updateNameAction,
} from "./actions";

describe("profile actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
  });

  it("validates display names", async () => {
    const result = await updateNameAction({}, new FormData());

    expect(result.error).toBe(
      "Enter a display name between 1 and 100 characters.",
    );
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it("updates a display name", async () => {
    const data = new FormData();
    data.set("name", "Updated");
    mocks.updateProfile.mockResolvedValue({ id: "user-id" });

    const result = await updateNameAction({}, data);

    expect(result.success).toBe("Display name updated.");
    expect(mocks.updateProfile).toHaveBeenCalledWith(
      "user-id",
      { name: "Updated" },
    );
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("rejects tutor avatars for students", async () => {
    const data = new FormData();
    data.set("avatarKey", "tutor-blue");

    const result = await updateAvatarAction({}, data);

    expect(result.error).toBe("Tutor avatars require a tutor role.");
    expect(mocks.updateAvatar).not.toHaveBeenCalled();
  });

  it("updates a valid student avatar", async () => {
    const data = new FormData();
    data.set("avatarKey", "student-green");
    mocks.updateAvatar.mockResolvedValue({
      id: "user-id",
      avatarKey: "student-green",
    });

    const result = await updateAvatarAction({}, data);

    expect(result.success).toBe("Avatar updated.");
    expect(mocks.updateAvatar).toHaveBeenCalledWith(
      "user-id",
      "student-green",
    );
  });
});
