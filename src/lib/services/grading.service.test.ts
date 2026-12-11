import { describe, expect, it } from "vitest";

import { runPytest } from "./grading.service";

describe("runPytest", () => {
  it("returns a passing grading result", async () => {
    const result = await runPytest(
      "def add(a, b):\n    return a + b\n",
      "from solution import add\n\ndef test_add():\n    assert add(2, 3) == 5\n",
    );

    expect(result.status).toBe("PASSED");
    expect(result.score).toBe(100);
  });

  it("returns failed output without exposing test internals", async () => {
    const result = await runPytest(
      "def add(a, b):\n    return 0\n",
      "from solution import add\n\ndef test_add():\n    assert add(2, 3) == 5\n",
    );

    expect(result.status).toBe("FAILED");
    expect(result.score).toBe(0);
  });
});
