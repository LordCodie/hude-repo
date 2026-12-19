import { describe, expect, it } from "vitest";

import { createContributionSheet } from "./contribution-sheet.service";

describe("createContributionSheet", () => {
  it("creates an editable Word document for a month's tutoring sessions", async () => {
    const document = await createContributionSheet({
      month: "2026-12",
      tutor: { name: "Peer Tutor", role: "PEER_TUTOR" },
      logs: [
        {
          sessionDate: new Date("2026-12-14T00:00:00.000Z"),
          timeIn: "08:00",
          timeOut: "08:30",
          durationMinutes: 30,
          summary: "Helped with a coding problem.",
          proof: null,
          student: { name: "Assisted Student" },
          problem: null,
        },
      ],
    });

    expect(document.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
    expect(document.byteLength).toBeGreaterThan(1_000);
  });
});
