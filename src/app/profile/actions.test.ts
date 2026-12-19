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
  updateCampusAction,
  updateInterestingFactAction,
  updateLinkedinAction,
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

  it("rejects avatar keys without a matching public image", async () => {
    const data = new FormData();
    data.set("avatarKey", "student-blue");

    const result = await updateAvatarAction({}, data);

    expect(result.error).toBe("Choose a valid avatar.");
    expect(mocks.updateAvatar).not.toHaveBeenCalled();
  });

  it("allows students to choose any provided avatar", async () => {
    const data = new FormData();
    data.set("avatarKey", "hacker");
    mocks.updateAvatar.mockResolvedValue({
      id: "user-id",
      avatarKey: "hacker",
    });

    const result = await updateAvatarAction({}, data);

    expect(result.success).toBe("Avatar updated.");
    expect(mocks.updateAvatar).toHaveBeenCalledWith(
      "user-id",
      "hacker",
    );
  });

  it("saves the selected campus and custom campus name", async () => {
    const data = new FormData();
    data.set("campus", "OTHER");
    data.set("campusOther", "West Campus");
    mocks.updateProfile.mockResolvedValue({ id: "user-id" });

    const result = await updateCampusAction({}, data);

    expect(result.success).toBe("Campus updated.");
    expect(mocks.updateProfile).toHaveBeenCalledWith("user-id", {
      campus: "OTHER",
      campusOther: "West Campus",
    });
  });

  it("requires a campus name when selecting Other", async () => {
    const data = new FormData();
    data.set("campus", "OTHER");

    const result = await updateCampusAction({}, data);

    expect(result.error).toContain("enter its name");
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it("saves a LinkedIn profile URL", async () => {
    const data = new FormData();
    data.set("linkedinUrl", "https://www.linkedin.com/in/student");
    mocks.updateProfile.mockResolvedValue({ id: "user-id" });

    const result = await updateLinkedinAction({}, data);

    expect(result.success).toBe("LinkedIn profile updated.");
    expect(mocks.updateProfile).toHaveBeenCalledWith("user-id", {
      linkedinUrl: "https://www.linkedin.com/in/student",
    });
  });

  it("clears a LinkedIn profile URL when the field is empty", async () => {
    const data = new FormData();
    data.set("linkedinUrl", "");
    mocks.updateProfile.mockResolvedValue({ id: "user-id" });

    const result = await updateLinkedinAction({}, data);

    expect(result.success).toBe("LinkedIn profile updated.");
    expect(mocks.updateProfile).toHaveBeenCalledWith("user-id", {
      linkedinUrl: null,
    });
  });

  it("rejects URLs that are not LinkedIn profile links", async () => {
    const data = new FormData();
    data.set("linkedinUrl", "https://example.com/in/student");

    const result = await updateLinkedinAction({}, data);

    expect(result.error).toContain("valid LinkedIn profile URL");
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it("saves an interesting fact for any account role", async () => {
    const data = new FormData();
    data.set("interestingFact", "I enjoy solving Rubik's cubes.");
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });
    mocks.updateProfile.mockResolvedValue({ id: "user-id" });

    const result = await updateInterestingFactAction({}, data);

    expect(result.success).toBe("Interesting fact updated.");
    expect(mocks.updateProfile).toHaveBeenCalledWith("user-id", {
      interestingFact: "I enjoy solving Rubik's cubes.",
    });
  });

  it("clears an interesting fact when the field is empty", async () => {
    const data = new FormData();
    data.set("interestingFact", "");
    mocks.updateProfile.mockResolvedValue({ id: "user-id" });

    const result = await updateInterestingFactAction({}, data);

    expect(result.success).toBe("Interesting fact updated.");
    expect(mocks.updateProfile).toHaveBeenCalledWith("user-id", {
      interestingFact: null,
    });
  });

  it("rejects interesting facts over 200 characters", async () => {
    const data = new FormData();
    data.set("interestingFact", "x".repeat(201));

    const result = await updateInterestingFactAction({}, data);

    expect(result.error).toContain("up to 200 characters");
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });
});
