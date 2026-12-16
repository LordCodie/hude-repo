import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  findUnique: vi.fn(),
  redirect: vi.fn(),
  io: vi.fn(async () => {}),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findUnique: mocks.findUnique,
    },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("next/cache", () => ({
  io: mocks.io,
}));

import Home from "./page";

describe("Home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.io.mockResolvedValue(undefined);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });
  });

  it("redirects unauthenticated users to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(Home()).rejects.toThrow("redirect:/sign-in");
    expect(mocks.io).toHaveBeenCalledOnce();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it("redirects missing profiles to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.findUnique.mockResolvedValue(null);

    await expect(Home()).rejects.toThrow("redirect:/sign-in");
  });

  it("redirects incomplete onboarding to onboarding", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.findUnique.mockResolvedValue({
      onboardingComplete: false,
    });

    await expect(Home()).rejects.toThrow("redirect:/onboarding");
  });

  it("redirects complete onboarding to the dashboard", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.findUnique.mockResolvedValue({
      onboardingComplete: true,
    });

    await expect(Home()).rejects.toThrow("redirect:/dashboard");
  });
});
