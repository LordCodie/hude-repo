import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContributionSheetDownloads } from "./contribution-sheet-downloads";

describe("ContributionSheetDownloads", () => {
  it("offers the latest sheet and a month-specific generation form", () => {
    const html = renderToStaticMarkup(
      <ContributionSheetDownloads
        currentMonth="2026-12"
        latestMonth="2026-11"
      />,
    );

    expect(html).toContain(
      'href="/api/contributions/sheet?month=2026-11"',
    );
    expect(html).toContain('type="month"');
    expect(html).toContain('value="2026-12"');
    expect(html).toContain("Generate and download");
  });
});
