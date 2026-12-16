import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TutorApplicationForm } from "./application-form";

describe("TutorApplicationForm", () => {
  it("renders a required statement field and submission action", () => {
    const html = renderToStaticMarkup(<TutorApplicationForm />);

    expect(html).toContain("Why would you like to become a peer tutor?");
    expect(html).toContain('minLength="30"');
    expect(html).toContain('maxLength="2000"');
    expect(html).toContain("Review application");
  });
});
