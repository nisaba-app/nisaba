// ---------------------------------------------------------------------------
// Domain Repository Tests
//
// Module: backend/src/modules/domains
// Description: domainsRepository CRUD and upsertById, plus
// duplicate-name rejection. Setup: DB truncation (RESTART IDENTITY
// CASCADE) before each test.
// ---------------------------------------------------------------------------
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { domainsRepository } from "./domains.repository";
import { db } from "../../database/db";
import { sql } from "drizzle-orm";

beforeEach(async () => {
  await db.execute(sql`
    TRUNCATE TABLE
      accounts, sessions, verifications,
      comments, discussions, favourites,
      books_contributions, books_genres, books_topics,
      formats, agents, books, genres, topics, domains, users
    RESTART IDENTITY CASCADE;
  `);
});

function seedDomain(overrides: Partial<{ name: string }> = {}) {
  return domainsRepository.insert({ name: "Seed Domain", ...overrides });
}

describe("insert(values)", () => {
  it("creates and returns the domain row", async () => {
    const domain = await domainsRepository.insert({ name: "Science" });

    expect(domain).toMatchObject({ name: "Science" });
    expect(domain).toHaveProperty("id");
  });

  it("throws on duplicate name", async () => {
    await seedDomain({ name: "Arts" });
    await expect(domainsRepository.insert({ name: "Arts" })).rejects.toThrow();
  });
});

describe("update(id, values)", () => {
  it("updates existing domain", async () => {
    const created = await seedDomain({ name: "Old" });
    const updated = await domainsRepository.update(created!.id, {
      name: "Updated",
    });

    expect(updated).toMatchObject({ id: created!.id, name: "Updated" });
  });

  it("returns undefined for missing id", async () => {
    const result = await domainsRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

describe("delete(id)", () => {
  it("deletes existing domain", async () => {
    const domain = await seedDomain({ name: "ToDelete" });
    const deleted = await domainsRepository.delete(domain!.id);

    expect(deleted).toMatchObject({ id: domain!.id, name: "ToDelete" });
    expect(await domainsRepository.getById(domain!.id)).toBeUndefined();
  });

  it("returns undefined for missing id", async () => {
    const result = await domainsRepository.delete(99999);
    expect(result).toBeUndefined();
  });
});

describe("getById(id)", () => {
  it("fetches domain by primary key", async () => {
    const domain = await seedDomain({ name: "History" });
    const result = await domainsRepository.getById(domain!.id);

    expect(result).toMatchObject({ id: domain!.id, name: "History" });
  });

  it("returns undefined for missing id", async () => {
    const result = await domainsRepository.getById(99999);
    expect(result).toBeUndefined();
  });
});

describe("upsertById(values)", () => {
  it("inserts new row when id is new", async () => {
    const row = await domainsRepository.upsertById({
      id: 100,
      name: "New Domain",
    });

    expect(row).toMatchObject({ id: 100, name: "New Domain" });
  });

  it("updates existing row on conflict", async () => {
    const created = await seedDomain({ name: "Old Domain" });

    const upserted = await domainsRepository.upsertById({
      id: created!.id,
      name: "Updated Domain",
    });

    expect(upserted).toMatchObject({
      id: created!.id,
      name: "Updated Domain",
    });
  });
});

afterAll(async () => {
  await db.execute(sql`
    TRUNCATE TABLE
      accounts, sessions, verifications,
      comments, discussions, favourites,
      books_contributions, books_genres, books_topics,
      formats, agents, books, genres, topics, domains, users
    RESTART IDENTITY CASCADE;
  `);
});
