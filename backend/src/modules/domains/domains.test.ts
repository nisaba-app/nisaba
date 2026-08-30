// -----------------------------------------------------------------------------
// Domain Repository Unit Tests
//
// Module: backend/src/modules/domains
// Description: Unit-test suite for domainsRepository. Covers CRUD and
// upsert operations against the domains table using Vitest.
//
// Setup:
//  - beforeEach truncates related tables (domains, books, agents, etc.)
//   with RESTART IDENTITY CASCADE for isolation.
//  - seedDomain() creates a base domain for reuse.
//
// Repository methods tested:
//  - insert(values)
//  - update(id, values)
//  - delete(id)
//  - getById(id)
//  - upsertById(values)
//
// Notes:
//  - Tests include happy paths, missing-id undefined returns, and
//   constraint failure branches.
// -----------------------------------------------------------------------------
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

// insert
describe("insert(values)", () => {
  // 1
  it("creates and returns the domain row", async () => {
    const domain = await domainsRepository.insert({ name: "Science" });

    expect(domain).toMatchObject({ name: "Science" });
    expect(domain).toHaveProperty("id");
  });

  // 2
  it("throws when inserting without required name", async () => {
    await expect(domainsRepository.insert({} as any)).rejects.toThrow();
  });

  // 3
  it("throws on duplicate name", async () => {
    await seedDomain({ name: "Arts" });
    await expect(domainsRepository.insert({ name: "Arts" })).rejects.toThrow();
  });
});

// update
describe("update(id, values)", () => {
  // 1
  it("updates existing domain", async () => {
    const created = await seedDomain({ name: "Old" });
    const updated = await domainsRepository.update(created!.id, {
      name: "Updated",
    });

    expect(updated).toMatchObject({ id: created!.id, name: "Updated" });
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await domainsRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  // 1
  it("deletes existing domain", async () => {
    const domain = await seedDomain({ name: "ToDelete" });
    const deleted = await domainsRepository.delete(domain!.id);

    expect(deleted).toMatchObject({ id: domain!.id, name: "ToDelete" });
    expect(await domainsRepository.getById(domain!.id)).toBeUndefined();
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await domainsRepository.delete(99999);
    expect(result).toBeUndefined();
  });
});

// getById
describe("getById(id)", () => {
  // 1
  it("fetches domain by primary key", async () => {
    const domain = await seedDomain({ name: "History" });
    const result = await domainsRepository.getById(domain!.id);

    expect(result).toMatchObject({ id: domain!.id, name: "History" });
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await domainsRepository.getById(99999);
    expect(result).toBeUndefined();
  });
});

// upsertById
describe("upsertById(values)", () => {
  // 1
  it("inserts new row when id is new", async () => {
    const row = await domainsRepository.upsertById({
      id: 100,
      name: "New Domain",
    });

    expect(row).toMatchObject({ id: 100, name: "New Domain" });
  });

  // 2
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

  // 3
  it("throws when upserting by id with missing name", async () => {
    await expect(
      domainsRepository.upsertById({ id: 1 } as any),
    ).rejects.toThrow();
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
