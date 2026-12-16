import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  calculateLeaderboard: vi.fn(),
}));

vi.mock("@/lib/services/leaderboard.service", () => ({
  calculateLeaderboard: mocks.calculateLeaderboard,
}));

import LeaderboardPage from "./page";

describe("LeaderboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.calculateLeaderboard.mockResolvedValue([
      {
        rank: 1,
        id: "user-id",
        name: "Student",
        role: "STUDENT",
        points: 40,
      },
    ]);
  });

  it("renders ranked users and scoring information", async () => {
    const page = await LeaderboardPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Leaderboard");
    expect(html).toContain("Student");
    expect(html).toContain("40");
    expect(html).toContain("First-pass problem points");
    expect(html).toContain("Verified tutoring points");
    expect(mocks.calculateLeaderboard).toHaveBeenCalledWith(
      undefined,
      "all",
    );
  });

  it("passes role and timeframe filters", async () => {
    await LeaderboardPage({
      searchParams: Promise.resolve({
        role: "PEER_TUTOR",
        timeframe: "7d",
      }),
    });

    expect(mocks.calculateLeaderboard).toHaveBeenCalledWith(
      "PEER_TUTOR",
      "7d",
    );
  });

  it("shows invalid-filter state", async () => {
    const page = await LeaderboardPage({
      searchParams: Promise.resolve({
        timeframe: "year",
      }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Invalid filters");
    expect(mocks.calculateLeaderboard).not.toHaveBeenCalled();
  });

  it("shows an empty state", async () => {
    mocks.calculateLeaderboard.mockResolvedValue([]);
    const page = await LeaderboardPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("No rankings found");
  });
});
