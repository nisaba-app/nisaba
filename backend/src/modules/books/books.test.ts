// ---------------------------------------------------------------------------
// Book Repository Tests
//
// Module: backend/src/modules/books
// Description: booksRepository CRUD, getByPgId, upserts, searchBooks
// read model, createBookWithNested, and duplicate-pgId rejection.
// Setup: DB truncation (RESTART IDENTITY CASCADE) before each test.
// ---------------------------------------------------------------------------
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

describe("insert(values)", () => {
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

describe("update(id, values)", () => {
  it("updates existing book", async () => {
    const created = await seedBook({ title: "Old Title" });
    const updated = await booksRepository.update(created!.id, {
      title: "New Title",
      description: "Updated",
    });

    expect(updated).toMatchObject({ id: created!.id, title: "New Title" });
  });
  it("returns undefined for missing id", async () => {
    const result = await booksRepository.update(99999, { title: "Ghost" });

    expect(result).toBeUndefined();
  });
});

describe("delete(id)", () => {
  it("deletes existing book", async () => {
    const book = await seedBook({ title: "Delete Me" });
    const deleted = await booksRepository.delete(book!.id);

    expect(deleted).toMatchObject({ id: book!.id, title: "Delete Me" });
    expect(await booksRepository.getById(book!.id)).toBeUndefined();
  });
  it("returns undefined for missing id", async () => {
    expect(await booksRepository.delete(99999)).toBeUndefined();
  });
});

describe("getById(id)", () => {
  it("fetches book by primary key", async () => {
    const book = await seedBook({ title: "Find Me" });
    const result = await booksRepository.getById(book!.id);

    expect(result).toMatchObject({ id: book!.id, title: "Find Me" });
  });
  it("returns undefined for missing id", async () => {
    expect(await booksRepository.getById(99999)).toBeUndefined();
  });
});

describe("getByPgId(pgId)", () => {
  it("fetches book by Project Gutenberg id", async () => {
    await seedBook({ title: "PG Book", pgId: 123 });
    const result = await booksRepository.getByPgId(123);

    expect(result).toMatchObject({ title: "PG Book", pgId: 123 });
  });
  it("returns undefined for missing pg_id", async () => {
    expect(await booksRepository.getByPgId(99999)).toBeUndefined();
  });
});

describe("searchBooks()", () => {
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

describe("upsertById(values)", () => {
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

describe("upsertByPgId(values)", () => {
  it("inserts new row when pgId is new", async () => {
    const row = await booksRepository.upsertByPgId({
      title: "PG Insert",
      langCode: "es",
      pgId: 55,
      licenseStatement: "unknown",
    });

    expect(row).toMatchObject({ title: "PG Insert", pgId: 55 });
  });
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

describe("createBookWithNested(data)", () => {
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
});

describe("constraint failures", () => {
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
