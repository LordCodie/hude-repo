import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContributionCreateForm } from "./contribution-create-form";

describe("ContributionCreateForm", () => {
  it("collects a dated session within the IDC weekday time window", () => {
    const html = renderToStaticMarkup(
      <ContributionCreateForm
        currentUserId="tutor-id"
        students={[{ id: "student-id", name: "Student", email: null }]}
        problems={[]}
      />,
    );

    expect(html).toContain('id="sessionDate"');
    expect(html).toContain('id="timeIn"');
    expect(html).toContain('min="08:00"');
    expect(html).toContain('max="16:55"');
    expect(html).toContain('id="timeOut"');
    expect(html).toContain('max="17:00"');
    expect(html).toContain("Monday to Friday");
    expect(html).not.toContain('name="durationMinutes"');
  });
});
