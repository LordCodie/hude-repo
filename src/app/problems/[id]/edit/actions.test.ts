import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  updateProblem: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
  hasRole: (
    user: { role: string },
    roles: readonly string[],
  ) => roles.includes(user.role),
}));

vi.mock("@/lib/services/problem-update.service", () => ({
  updateProblem: mocks.updateProblem,
}));

vi.mock("next/cache", () => ({
  refresh: mocks.refresh,
}));

import { updateProblemAction } from "./actions";

function validFormData(archived = "false") {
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
  data.set("archived", archived);
  return data;
}

describe("updateProblemAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "tutor-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });
  });

  it("validates problem updates", async () => {
    const result = await updateProblemAction(
      "problem-id",
      {},
      new FormData(),
    );

    expect(result.error).toBe(
      "Check the title, description, code, difficulty, point value, and archive choice.",
    );
    expect(mocks.updateProblem).not.toHaveBeenCalled();
  });

  it("rejects student editors", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });

    const result = await updateProblemAction(
      "problem-id",
      {},
      validFormData(),
    );

    expect(result.error).toBe(
      "Only tutors and administrators can edit problems.",
    );
    expect(mocks.updateProblem).not.toHaveBeenCalled();
  });

  it("updates a problem and refreshes the page", async () => {
    mocks.updateProblem.mockResolvedValue({ id: "problem-id" });

    const result = await updateProblemAction(
      "problem-id",
      {},
      validFormData(),
    );

    expect(result.success).toBe("Problem updated.");
    expect(mocks.updateProblem).toHaveBeenCalledWith(
      "problem-id",
      expect.objectContaining({
        title: "Add two numbers",
        pointValue: 10,
        archived: false,
      }),
    );
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("confirms archive behavior", async () => {
    mocks.updateProblem.mockResolvedValue({ id: "problem-id" });

    const result = await updateProblemAction(
      "problem-id",
      {},
      validFormData("true"),
    );

    expect(result.success).toBe(
      "Problem archived. Submission history was preserved.",
    );
  });
});
