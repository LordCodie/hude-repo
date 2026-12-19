import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CampusSelector } from "./campus-selector";

describe("CampusSelector", () => {
  it("shows a required custom name field for an existing Other selection", () => {
    const html = renderToStaticMarkup(
      <CampusSelector campus="OTHER" campusOther="West Campus" />,
    );

    expect(html).toContain('name="campus" required=""');
    expect(html).toContain('value="OTHER" selected=""');
    expect(html).toContain('name="campusOther"');
    expect(html).toContain('value="West Campus"');
  });

  it("does not render a custom name field for a listed campus", () => {
    const html = renderToStaticMarkup(
      <CampusSelector campus="ROSEBANK" campusOther={null} />,
    );

    expect(html).toContain("Rosebank");
    expect(html).not.toContain('name="campusOther"');
  });
});
