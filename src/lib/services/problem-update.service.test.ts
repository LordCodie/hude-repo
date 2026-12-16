import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  problem: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import { updateProblem } from "./problem-update.service";

describe("updateProblem", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("archives a problem without deleting submissions", async () => {
    prismaMock.problem.findUnique.mockResolvedValue({
      id: "problem-id",
    });
    prismaMock.problem.update.mockResolvedValue({
      id: "problem-id",
      archived: true,
    });

    await updateProblem("problem-id", { archived: true });

    expect(prismaMock.problem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { archived: true },
      }),
    );
    expect(prismaMock.problem.update).not.toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ submissions: expect.anything() }),
      }),
    );
  });
});
