import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const databaseUrl = process.env.DATABASE_URL_TEST;

describe.skipIf(!databaseUrl)("database integration", () => {
  let client: PrismaClient;

  beforeAll(() => {
    client = new PrismaClient({
      adapter: new PrismaPg({ connectionString: databaseUrl }),
    });
  });

  afterAll(async () => {
    await client.$disconnect();
  });

  it("can query the test database", async () => {
    const result = await client.$queryRaw<[{ value: number }]>`
      SELECT 1 AS value
    `;
    expect(result[0]?.value).toBe(1);
  });
});
