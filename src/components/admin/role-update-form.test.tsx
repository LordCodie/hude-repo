import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { RoleUpdateForm } from "./role-update-form";

describe("RoleUpdateForm", () => {
  it("shows all valid roles and starts with the current role selected", () => {
    const html = renderToStaticMarkup(
      <RoleUpdateForm
        userId="ck1234567890abcdefghijkl"
        currentRole="STUDENT"
        isCurrentUser={false}
      />,
    );

    expect(html).toContain("Current role");
    expect(html).toContain("Student");
    expect(html).toContain('<option value="STUDENT" selected="">Student</option>');
    expect(html).toContain('<option value="PEER_TUTOR">Peer tutor</option>');
    expect(html).toContain('<option value="LEAD_TUTOR">Lead tutor</option>');
    expect(html).toContain('<option value="ADMIN">Administrator</option>');
    expect(html).toContain("Review role change");
  });

  it("prevents an administrator from changing their own role", () => {
    const html = renderToStaticMarkup(
      <RoleUpdateForm
        userId="ck1234567890abcdefghijkl"
        currentRole="ADMIN"
        isCurrentUser
      />,
    );

    expect(html).toContain("You cannot change your own role");
    expect(html).not.toContain("Assign role");
    expect(html).not.toContain("Review role change");
  });
});
