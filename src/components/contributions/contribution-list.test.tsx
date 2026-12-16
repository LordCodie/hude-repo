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
    const reviewerMarkup = renderToStaticMarkup(
      <ContributionList
        currentUserId="reviewer-id"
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
    expect(reviewerMarkup).toContain('id="tutorId"');
    expect(reviewerMarkup).toContain('id="studentId"');
  });

  it("renders status and problem filters with a loading state", () => {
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
    expect(html).toContain('id="status"');
    expect(html).toContain("Loading contribution logs");
  });
});
