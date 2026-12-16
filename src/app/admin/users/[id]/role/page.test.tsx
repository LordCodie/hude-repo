import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  findUnique: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
  redirect: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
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
  notFound: mocks.notFound,
  redirect: mocks.redirect,
}));

vi.mock("@/components/admin/role-update-form", () => ({
  RoleUpdateForm: ({
    userId,
    currentRole,
    isCurrentUser,
  }: {
    userId: string;
    currentRole: string;
    isCurrentUser: boolean;
  }) => (
    <div
      data-user-id={userId}
      data-current-role={currentRole}
      data-is-current-user={isCurrentUser}
    />
  ),
}));

import UserRolePage from "./page";

const targetId = "ck1234567890abcdefghijkl";

describe("UserRolePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "ck1234567890abcdefghijklm",
      role: "ADMIN",
    });
    mocks.findUnique.mockResolvedValue({
      id: targetId,
      name: "Student Name",
      email: "student@wethinkcode.co.za",
      role: "STUDENT",
    });
  });

  it("renders the selected account and role form for administrators", async () => {
    const page = await UserRolePage({
      params: Promise.resolve({ id: targetId }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Manage user role");
    expect(html).toContain("Back to user management");
    expect(html).toContain("Student Name");
    expect(html).toContain("student@wethinkcode.co.za");
    expect(html).toContain(`data-user-id="${targetId}"`);
    expect(html).toContain('data-current-role="STUDENT"');
    expect(html).toContain('data-is-current-user="false"');
  });

  it("redirects signed-out visitors to sign in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(
      UserRolePage({ params: Promise.resolve({ id: targetId }) }),
    ).rejects.toThrow("REDIRECT:/sign-in");
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it("redirects non-administrators to the dashboard", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "ck1234567890abcdefghijklm",
      role: "STUDENT",
    });

    await expect(
      UserRolePage({ params: Promise.resolve({ id: targetId }) }),
    ).rejects.toThrow("REDIRECT:/dashboard");
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it("rejects malformed IDs before checking the session", async () => {
    await expect(
      UserRolePage({ params: Promise.resolve({ id: "invalid" }) }),
    ).rejects.toThrow("NOT_FOUND");
    expect(mocks.getSessionUser).not.toHaveBeenCalled();
  });

  it("renders not found when the selected account does not exist", async () => {
    mocks.findUnique.mockResolvedValue(null);

    await expect(
      UserRolePage({ params: Promise.resolve({ id: targetId }) }),
    ).rejects.toThrow("NOT_FOUND");
  });

  it("identifies when the administrator selected their own account", async () => {
    mocks.findUnique.mockResolvedValue({
      id: "ck1234567890abcdefghijklm",
      name: "Admin",
      email: "admin@wethinkcode.co.za",
      role: "ADMIN",
    });

    const page = await UserRolePage({
      params: Promise.resolve({ id: "ck1234567890abcdefghijklm" }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('data-is-current-user="true"');
  });
});
