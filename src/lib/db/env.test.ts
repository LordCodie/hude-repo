import { describe, expect, it } from "vitest";

import { getDatabaseUrl } from "./env";

describe("getDatabaseUrl", () => {
  it("accepts a PostgreSQL URL", () => {
    expect(
      getDatabaseUrl({
        DATABASE_URL:
          "postgresql://hude:password@localhost:5432/hude?schema=public",
      }),
    ).toBe(
      "postgresql://hude:password@localhost:5432/hude?schema=public",
    );
  });

  it("rejects missing or non-PostgreSQL URLs", () => {
    expect(() => getDatabaseUrl({ DATABASE_URL: undefined })).toThrow(
      "DATABASE_URL is required",
    );
    expect(() =>
      getDatabaseUrl({ DATABASE_URL: "mysql://hude:password@localhost/hude" }),
    ).toThrow("PostgreSQL protocol");
  });

  it("rejects placeholder credentials", () => {
    expect(() =>
      getDatabaseUrl({
        DATABASE_URL:
          "postgresql://USERNAME:PASSWORD@localhost:5432/hude",
      }),
    ).toThrow("placeholder credentials");
  });
});
