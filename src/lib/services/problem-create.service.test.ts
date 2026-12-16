import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  problem: {
    create: vi.fn(),
  },
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import { createProblem } from "./problem-create.service";

describe("createProblem", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a problem for the session-derived creator", async () => {
    prismaMock.problem.create.mockResolvedValue({
      id: "problem-id",
      title: "Add two numbers",
    });

    await createProblem("tutor-id", {
      title: "Add two numbers",
      description: "Implement a function that adds two numbers.",
      starterCode: "def add(a, b):\n    pass",
      hiddenTestCode:
        "from solution import add\n\ndef test_add():\n    assert add(2, 3) == 5",
      difficulty: "EASY",
      pointValue: 10,
    });

    expect(prismaMock.problem.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          creatorId: "tutor-id",
          pointValue: 10,
        }),
      }),
    );
  });
});
