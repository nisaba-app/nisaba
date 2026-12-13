// ---------------------------------------------------------------------------
// Genre Repository Tests
//
// Module: backend/src/modules/genres
// Description: genresRepository CRUD, upsertById, findOrCreateByName
// (incl. tx), and duplicate-name rejection. Setup: DB truncation
// (RESTART IDENTITY CASCADE) before each test.
// ---------------------------------------------------------------------------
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

describe("insert(values)", () => {
  it("creates and returns the genre row", async () => {
    const genre = await genresRepository.insert({ name: "Fantasy" });
    expect(genre).toMatchObject({ name: "Fantasy" });
    expect(genre).toHaveProperty("id");
  });

  it("throws on duplicate name", async () => {
    await seedGenre({ name: "Drama" });
    await expect(genresRepository.insert({ name: "Drama" })).rejects.toThrow();
  });
});

describe("update(id, values)", () => {
  it("updates existing genre", async () => {
    const created = await seedGenre({ name: "Old" });
    const updated = await genresRepository.update(created!.id, {
      name: "Updated",
    });
    expect(updated).toMatchObject({ id: created!.id, name: "Updated" });
  });

  it("returns undefined for missing id", async () => {
    const result = await genresRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

describe("delete(id)", () => {
  it("deletes existing genre", async () => {
    const genre = await seedGenre({ name: "ToDelete" });
    const deleted = await genresRepository.delete(genre!.id);
    expect(deleted).toMatchObject({ id: genre!.id, name: "ToDelete" });
    expect(await genresRepository.getById(genre!.id)).toBeUndefined();
  });

  it("returns undefined for missing id", async () => {
    const result = await genresRepository.delete(99999);
    expect(result).toBeUndefined();
  });
});

describe("getById(id)", () => {
  it("fetches genre by primary key", async () => {
    const genre = await seedGenre({ name: "History" });
    const result = await genresRepository.getById(genre!.id);
    expect(result).toMatchObject({ id: genre!.id, name: "History" });
  });

  it("returns undefined for missing id", async () => {
    expect(await genresRepository.getById(99999)).toBeUndefined();
  });
});

describe("upsertById(values)", () => {
  it("inserts new row when id is new", async () => {
    const row = await genresRepository.upsertById({
      id: 100,
      name: "New Genre",
    });
    expect(row).toMatchObject({ id: 100, name: "New Genre" });
  });

  it("updates existing row on conflict", async () => {
    const created = await seedGenre({ name: "Old Genre" });
    const upserted = await genresRepository.upsertById({
      id: created!.id,
      name: "Updated Genre",
    });
    expect(upserted).toMatchObject({ id: created!.id, name: "Updated Genre" });
  });
});

describe("findOrCreateByName(name, tx?)", () => {
  it("creates genre when name does not exist (no tx)", async () => {
    const genre = await genresRepository.findOrCreateByName("Romance");
    expect(genre).toMatchObject({ name: "Romance" });
    expect(genre).toHaveProperty("id");
  });

  it("returns existing genre when name exists (no tx)", async () => {
    const existing = await seedGenre({ name: "Grace" });
    const genre = await genresRepository.findOrCreateByName("Grace");
    expect(genre).toMatchObject({ id: existing!.id, name: "Grace" });
  });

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
