import { describe, expect, it, vi } from "vitest";

vi.mock("./session", () => ({
  hasRole: (
    user: { role: string },
    roles: readonly string[],
  ) => roles.includes(user.role),
}));

import {
  ForbiddenError,
  requireApiOwner,
  requireApiOwnerOrRole,
  requireApiRole,
} from "./authorization";

const student = {
  id: "student-id",
  role: "STUDENT" as const,
  sessionVersion: 0,
};

describe("authorization helpers", () => {
  it("requires an allowed role", () => {
    expect(() =>
      requireApiRole(student, ["PEER_TUTOR", "ADMIN"]),
    ).toThrow(ForbiddenError);
    expect(() =>
      requireApiRole(student, ["STUDENT"]),
    ).not.toThrow();
  });

  it("requires resource ownership", () => {
    expect(() => requireApiOwner(student, "another-id")).toThrow(
      ForbiddenError,
    );
    expect(() => requireApiOwner(student, "student-id")).not.toThrow();
  });

  it("allows an owner or an authorized reviewer", () => {
    expect(() =>
      requireApiOwnerOrRole(
        { ...student, role: "LEAD_TUTOR" },
        "another-id",
        ["LEAD_TUTOR", "ADMIN"],
      ),
    ).not.toThrow();
    expect(() =>
      requireApiOwnerOrRole(student, "another-id", [
        "LEAD_TUTOR",
        "ADMIN",
      ]),
    ).toThrow(ForbiddenError);
  });
});
