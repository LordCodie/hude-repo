import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContributionList } from "./contribution-list";

describe("ContributionList", () => {
  it("shows only the role-appropriate person filters", () => {
    const studentMarkup = renderToStaticMarkup(
      <ContributionList
        currentUserId="student-id"
        role="STUDENT"
        students={[]}
        tutors={[]}
        problems={[]}
      />,
    );
    const tutorMarkup = renderToStaticMarkup(
      <ContributionList
        currentUserId="tutor-id"
        role="PEER_TUTOR"
        students={[]}
        tutors={[]}
        problems={[]}
      />,
    );
    const leadTutorMarkup = renderToStaticMarkup(
      <ContributionList
        currentUserId="lead-tutor-id"
        role="LEAD_TUTOR"
        students={[]}
        tutors={[]}
        problems={[]}
      />,
    );

    expect(studentMarkup).toContain('id="tutorId"');
    expect(studentMarkup).not.toContain('id="studentId"');
    expect(tutorMarkup).toContain('id="studentId"');
    expect(tutorMarkup).not.toContain('id="tutorId"');
    expect(leadTutorMarkup).toContain('id="tutorId"');
    expect(leadTutorMarkup).toContain('id="studentId"');
  });

  it("renders a problem filter without in-app approval controls", () => {
    const html = renderToStaticMarkup(
      <ContributionList
        currentUserId="student-id"
        role="STUDENT"
        students={[]}
        tutors={[]}
        problems={[]}
      />,
    );

    expect(html).toContain('id="problemId"');
    expect(html).not.toContain('id="status"');
    expect(html).not.toContain("Verify log");
    expect(html).not.toContain("Reject log");
    expect(html).toContain("Loading contribution logs");
  });
});
