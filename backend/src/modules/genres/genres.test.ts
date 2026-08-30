// -----------------------------------------------------------------------------
// Genre Repository Unit Tests
//
// Module: backend/src/modules/genres
// Description: Unit-test suite for genresRepository. Covers CRUD, upsert,
// and find-or-create operations against the genres table using Vitest.
//
// Setup:
//  - beforeEach truncates related tables with RESTART IDENTITY CASCADE.
//  - seedGenre() creates a base genre for reuse.
//
// Repository methods tested:
//  - insert(values)
//  - update(id, values)
//  - delete(id)
//  - getById(id)
//  - upsertById(values)
//  - findOrCreateByName(name, tx?)
//
// Notes:
//  - Tests include happy paths, missing-id undefined returns, and
//   constraint failure branches.
// -----------------------------------------------------------------------------
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { genresRepository } from "./genres.repository";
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

function seedGenre(overrides: Partial<{ name: string }> = {}) {
  return genresRepository.insert({ name: "Seed Genre", ...overrides });
}

// insert
describe("insert(values)", () => {
  // 1
  it("creates and returns the genre row", async () => {
    const genre = await genresRepository.insert({ name: "Fantasy" });
    expect(genre).toMatchObject({ name: "Fantasy" });
    expect(genre).toHaveProperty("id");
  });

  // 2
  it("throws when inserting without required name", async () => {
    await expect(genresRepository.insert({} as any)).rejects.toThrow();
  });

  // 3
  it("throws on duplicate name", async () => {
    await seedGenre({ name: "Drama" });
    await expect(genresRepository.insert({ name: "Drama" })).rejects.toThrow();
  });
});

// update
describe("update(id, values)", () => {
  // 1
  it("updates existing genre", async () => {
    const created = await seedGenre({ name: "Old" });
    const updated = await genresRepository.update(created!.id, {
      name: "Updated",
    });
    expect(updated).toMatchObject({ id: created!.id, name: "Updated" });
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await genresRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  // 1
  it("deletes existing genre", async () => {
    const genre = await seedGenre({ name: "ToDelete" });
    const deleted = await genresRepository.delete(genre!.id);
    expect(deleted).toMatchObject({ id: genre!.id, name: "ToDelete" });
    expect(await genresRepository.getById(genre!.id)).toBeUndefined();
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await genresRepository.delete(99999);
    expect(result).toBeUndefined();
  });
});

// getById
describe("getById(id)", () => {
  // 1
  it("fetches genre by primary key", async () => {
    const genre = await seedGenre({ name: "History" });
    const result = await genresRepository.getById(genre!.id);
    expect(result).toMatchObject({ id: genre!.id, name: "History" });
  });

  // 2
  it("returns undefined for missing id", async () => {
    expect(await genresRepository.getById(99999)).toBeUndefined();
  });
});

// upsertById
describe("upsertById(values)", () => {
  // 1
  it("inserts new row when id is new", async () => {
    const row = await genresRepository.upsertById({
      id: 100,
      name: "New Genre",
    });
    expect(row).toMatchObject({ id: 100, name: "New Genre" });
  });

  // 2
  it("updates existing row on conflict", async () => {
    const created = await seedGenre({ name: "Old Genre" });
    const upserted = await genresRepository.upsertById({
      id: created!.id,
      name: "Updated Genre",
    });
    expect(upserted).toMatchObject({ id: created!.id, name: "Updated Genre" });
  });

  // 3
  it("throws when upserting by id with missing name", async () => {
    await expect(
      genresRepository.upsertById({ id: 1 } as any),
    ).rejects.toThrow();
  });
});

// findOrCreateByName
describe("findOrCreateByName(name, tx?)", () => {
  // 1
  it("creates genre when name does not exist (no tx)", async () => {
    const genre = await genresRepository.findOrCreateByName("Romance");
    expect(genre).toMatchObject({ name: "Romance" });
    expect(genre).toHaveProperty("id");
  });

  // 2
  it("returns existing genre when name exists (no tx)", async () => {
    const existing = await seedGenre({ name: "Grace" });
    const genre = await genresRepository.findOrCreateByName("Grace");
    expect(genre).toMatchObject({ id: existing!.id, name: "Grace" });
  });

  // 3
  it("creates genre with transaction (tx branch)", async () => {
    await db.transaction(async (tx) => {
      const genre = await genresRepository.findOrCreateByName("TxGenre", tx);
      expect(genre).toMatchObject({ name: "TxGenre" });
      expect(genre).toHaveProperty("id");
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
