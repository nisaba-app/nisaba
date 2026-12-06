// -----------------------------------------------------------------------------
// Book Repository Unit Tests
//
// Module: backend/src/modules/books
// Description: Unit-test suite for booksRepository. Covers CRUD, lookup,
// upsert, nested creation, and constraint failures using Vitest. The list
// read model is exercised through the canonical query object.
//
// Setup:
//  - beforeEach truncates books and related nested tables (formats,
//   books_genres, books_topics, books_contributions, agents, genres,
//   topics, domains, users) with RESTART IDENTITY CASCADE.
//  - seedBook(overrides) creates a base book for reuse.
//
// Repository methods tested:
//  - insert(values), update(id, values), delete(id), getById(id)
//  - getByPgId(pgId)
//  - upsertById(values), upsertByPgId(values)
//  - createBookWithNested(data)
// -----------------------------------------------------------------------------
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { booksRepository } from "./books.repository";
import { booksService } from "./books.service";
import { searchBooks } from "@/database/queries/book.queries";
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

function seedBook(
  overrides: Partial<{
    title: string;
    langCode: string;
    pgId: number;
    licenseStatement?: string;
  }> = {},
) {
  return booksRepository.insert({
    title: "Seed Book",
    langCode: "en",
    licenseStatement: "unknown",
    ...overrides,
  });
}

// insert
describe("insert(values)", () => {
  // 1
  it("creates and returns the book row", async () => {
    const book = await booksRepository.insert({
      title: "Test Title",
      langCode: "en",
      licenseStatement: "unknown",
      description: "A test book",
    });

    expect(book).toMatchObject({ title: "Test Title", langCode: "en" });
    expect(book).toHaveProperty("id");
  });
});

// update
describe("update(id, values)", () => {
  // 1
  it("updates existing book", async () => {
    const created = await seedBook({ title: "Old Title" });
    const updated = await booksRepository.update(created!.id, {
      title: "New Title",
      description: "Updated",
    });

    expect(updated).toMatchObject({ id: created!.id, title: "New Title" });
  });
  // 2
  it("returns undefined for missing id", async () => {
    const result = await booksRepository.update(99999, { title: "Ghost" });

    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  // 1
  it("deletes existing book", async () => {
    const book = await seedBook({ title: "Delete Me" });
    const deleted = await booksRepository.delete(book!.id);

    expect(deleted).toMatchObject({ id: book!.id, title: "Delete Me" });
    expect(await booksRepository.getById(book!.id)).toBeUndefined();
  });
  // 2
  it("returns undefined for missing id", async () => {
    expect(await booksRepository.delete(99999)).toBeUndefined();
  });
});

// getById
describe("getById(id)", () => {
  // 1
  it("fetches book by primary key", async () => {
    const book = await seedBook({ title: "Find Me" });
    const result = await booksRepository.getById(book!.id);

    expect(result).toMatchObject({ id: book!.id, title: "Find Me" });
  });
  // 2
  it("returns undefined for missing id", async () => {
    expect(await booksRepository.getById(99999)).toBeUndefined();
  });
});

// getByPgId
describe("getByPgId(pgId)", () => {
  // 1
  it("fetches book by Project Gutenberg id", async () => {
    await seedBook({ title: "PG Book", pgId: 123 });
    const result = await booksRepository.getByPgId(123);

    expect(result).toMatchObject({ title: "PG Book", pgId: 123 });
  });
  // 2
  it("returns undefined for missing pg_id", async () => {
    expect(await booksRepository.getByPgId(99999)).toBeUndefined();
  });
});

// list read model
describe("searchBooks()", () => {
  // 1
  it("returns an array of books via the canonical read-model path", async () => {
    await seedBook({ title: "A" });
    await seedBook({ title: "B" });
    const { data } = await searchBooks({
      filters: {},
      pagination: { page: 1, pageSize: 10 },
    });

    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(2);
    expect(data.some((book) => book.title === "A")).toBe(true);
    expect(data.some((book) => book.title === "B")).toBe(true);
  });
});

// upsertById
describe("upsertById(values)", () => {
  // 1
  it("inserts new row when id is new", async () => {
    const row = await booksRepository.upsertById({
      id: 100,
      title: "New Book",
      langCode: "fr",
      licenseStatement: "unknown",
    });

    expect(row).toMatchObject({ id: 100, title: "New Book" });
    expect(row!.updatedAt).toBeDefined();
  });
  // 2
  it("updates existing row on conflict and sets updatedAt", async () => {
    const created = await seedBook({ title: "Old Book" });
    const upserted = await booksRepository.upsertById({
      id: created!.id,
      title: "Updated Book",
      langCode: "de",
      licenseStatement: "unknown",
      description: "Updated desc",
    });

    expect(upserted).toMatchObject({
      id: created!.id,
      title: "Updated Book",
      langCode: "de",
    });
    expect(upserted!.updatedAt).toBeDefined();
  });
});

// upsertByPgId
describe("upsertByPgId(values)", () => {
  // 1
  it("inserts new row when pgId is new", async () => {
    const row = await booksRepository.upsertByPgId({
      title: "PG Insert",
      langCode: "es",
      pgId: 55,
      licenseStatement: "unknown",
    });

    expect(row).toMatchObject({ title: "PG Insert", pgId: 55 });
  });
  // 2
  it("updates existing row on pgId conflict and sets updatedAt", async () => {
    await seedBook({ title: "First", pgId: 77, langCode: "it" });
    const upserted = await booksRepository.upsertByPgId({
      title: "Updated",
      langCode: "pt",
      pgId: 77,
      licenseStatement: "unknown",
      description: "Updated desc",
    });

    expect(upserted).toMatchObject({ title: "Updated", pgId: 77 });
    expect(upserted!.updatedAt).toBeDefined();
  });
});

// createBookWithNested
describe("createBookWithNested(data)", () => {
  // 1
  it("creates book with nested agents, genres, topics and formats", async () => {
    const book = await booksService.createBookWithNested({
      title: "Nested Book",
      langCode: "en",
      pgId: 42,
      agents: [{ name: "Alice", role: "author" }],
      genres: ["Fantasy"],
      topics: ["Magic"],
      formats: [
        { mimeType: "text/plain", fileUrl: "http://example.com/book.txt" },
      ],
    });

    expect(book).toHaveProperty("id");
    expect(book).toMatchObject({ title: "Nested Book", langCode: "en" });
  });
  // 2
  it("throws when required title is missing in nested payload", async () => {
    await expect(
      booksService.createBookWithNested({
        langCode: "en",
      } as any),
    ).rejects.toThrow();
  });
});

// constraint failures
describe("constraint failures", () => {
  // 1
  it("throws when inserting without required title", async () => {
    await expect(
      booksRepository.insert({ langCode: "en" } as any),
    ).rejects.toThrow();
  });
  // 2
  it("throws when inserting without required langCode", async () => {
    await expect(
      booksRepository.insert({ title: "No Lang" } as any),
    ).rejects.toThrow();
  });
  // 3
  it("throws on duplicate pg_id", async () => {
    await seedBook({ title: "Dup", pgId: 88 });

    await expect(
      booksRepository.insert({
        title: "Dup2",
        langCode: "en",
        pgId: 88,
        licenseStatement: "unknown",
      }),
    ).rejects.toThrow();
  });
  // 4
  it("throws when upserting by id with missing title", async () => {
    await expect(
      booksRepository.upsertById({ id: 1, langCode: "en" } as any),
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
