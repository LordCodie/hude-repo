import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  findMany: vi.fn(),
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
      findMany: mocks.findMany,
    },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import AdminPage from "./page";

const userId = "ck1234567890abcdefghijkl";

describe("AdminPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "ck1234567890abcdefghijklm",
      role: "ADMIN",
    });
    mocks.findMany.mockResolvedValue([
      {
        id: userId,
        name: "Student Name",
        email: "student@wethinkcode.co.za",
        role: "STUDENT",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      },
    ]);
  });

  it("lists recent users with links to role management", async () => {
    const page = await AdminPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("User management");
    expect(html).toContain("Recent accounts");
    expect(html).toContain("Student Name");
    expect(html).toContain("student@wethinkcode.co.za");
    expect(html).toContain('href="/admin/users/ck1234567890abcdefghijkl/role"');
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: undefined,
        orderBy: { createdAt: "desc" },
        take: 51,
      }),
    );
  });

  it("searches names and emails case-insensitively", async () => {
    mocks.findMany.mockResolvedValue([]);

    const page = await AdminPage({
      searchParams: Promise.resolve({ q: "  student@wethinkcode.co.za " }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("No matching users");
    expect(html).toContain("student@wethinkcode.co.za");
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { name: { contains: "student@wethinkcode.co.za", mode: "insensitive" } },
            { email: { contains: "student@wethinkcode.co.za", mode: "insensitive" } },
          ],
        },
      }),
    );
  });

  it("rejects repeated search parameters without querying users", async () => {
    const page = await AdminPage({
      searchParams: Promise.resolve({ q: ["first", "second"] }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Please search using a single name or email address.");
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("rejects search terms over the length limit", async () => {
    const page = await AdminPage({
      searchParams: Promise.resolve({ q: "x".repeat(101) }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Search terms must be 100 characters or fewer.");
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("renders a clear empty state when no accounts are available", async () => {
    mocks.findMany.mockResolvedValue([]);

    const page = await AdminPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("No users found");
  });

  it("redirects signed-out visitors to sign in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(
      AdminPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("REDIRECT:/sign-in");
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("redirects non-administrators to the dashboard", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: userId,
      role: "STUDENT",
    });

    await expect(
      AdminPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("REDIRECT:/dashboard");
    expect(mocks.findMany).not.toHaveBeenCalled();
  });
});
