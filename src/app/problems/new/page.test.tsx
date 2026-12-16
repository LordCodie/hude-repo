import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/components/problems/problem-create-form", () => ({
  ProblemCreateForm: () => <div data-create-form="true" />,
}));

import NewProblemPage from "./page";

describe("NewProblemPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders for an authorized tutor", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "tutor-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });

    const page = await NewProblemPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Create a coding problem");
    expect(html).toContain('data-create-form="true"');
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(NewProblemPage()).rejects.toThrow(
      "redirect:/sign-in",
    );
  });

  it("redirects students to the dashboard", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(NewProblemPage()).rejects.toThrow(
      "redirect:/dashboard",
    );
  });
});
