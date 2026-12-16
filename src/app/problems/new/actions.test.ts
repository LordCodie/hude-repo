import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  createProblem: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
  hasRole: (
    user: { role: string },
    roles: readonly string[],
  ) => roles.includes(user.role),
}));

vi.mock("@/lib/services/problem-create.service", () => ({
  createProblem: mocks.createProblem,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import { createProblemAction } from "./actions";

function validFormData() {
  const data = new FormData();
  data.set("title", "Add two numbers");
  data.set("description", "Implement a function that adds two numbers.");
  data.set("starterCode", "def add(a, b):\n    pass");
  data.set(
    "hiddenTestCode",
    "from solution import add\n\ndef test_add():\n    assert add(2, 3) == 5",
  );
  data.set("difficulty", "EASY");
  data.set("pointValue", "10");
  return data;
}

describe("createProblemAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "tutor-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });
  });

  it("validates problem fields", async () => {
    const result = await createProblemAction({}, new FormData());

    expect(result.error).toBe(
      "Check the title, description, code, difficulty, and point value.",
    );
    expect(mocks.createProblem).not.toHaveBeenCalled();
  });

  it("rejects student creators", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });

    const result = await createProblemAction({}, validFormData());

    expect(result.error).toBe(
      "Only tutors and administrators can create problems.",
    );
    expect(mocks.createProblem).not.toHaveBeenCalled();
  });

  it("creates a problem and redirects to it", async () => {
    mocks.createProblem.mockResolvedValue({ id: "problem-id" });
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(
      createProblemAction({}, validFormData()),
    ).rejects.toThrow("redirect:/problems/problem-id");
    expect(mocks.createProblem).toHaveBeenCalledWith(
      "tutor-id",
      expect.objectContaining({
        title: "Add two numbers",
        pointValue: 10,
      }),
    );
  });
});
