import { describe, expect, it } from "vitest";

import { forumNudges } from "./forum";

describe("forumNudges", () => {
  it("nudges code blocks toward hints", () => {
    expect(forumNudges("```python\nprint('answer')\n```")).toContain(
      "Prefer a hint or explanation over a complete solution.",
    );
  });

  it("does not nudge ordinary questions", () => {
    expect(forumNudges("How should I approach this problem?")).toEqual([]);
  });
});
