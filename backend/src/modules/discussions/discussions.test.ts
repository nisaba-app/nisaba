// -----------------------------------------------------------------------------
// Discussion Repository Unit Tests
//
// Module: backend/src/modules/discussions
// Description: Unit-test suite for discussionsRepository. Covers CRUD and
// lookup operations against the discussions table using Vitest.
//
// Setup:
//  - beforeEach truncates related tables with RESTART IDENTITY CASCADE.
//  - seedDiscussion() creates a base discussion for reuse.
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
import { discussionsRepository } from "./discussions.repository";
import { booksRepository } from "../books/books.repository";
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

async function seedDiscussion(
  overrides: Partial<{
    title: string;
    bookId: number;
    userId: string | null;
  }> = {},
) {
  // Ensure a book exists for the required bookId FK.
  const book = await booksRepository.insert({
    title: "Discussion Book",
    langCode: "en",
    licenseStatement: "unknown",
  });
  return discussionsRepository.insert({
    title: "Seed Discussion",
    ...overrides,
    bookId: overrides.bookId ?? book!.id!,
  });
}

// insert
describe("insert(values)", () => {
  it("creates and returns the discussion row", async () => {
    const discussion = await seedDiscussion({ title: "Hello world" });
    expect(discussion).toBeDefined();
    expect(discussion!).toMatchObject({ title: "Hello world" });
    expect(discussion!).toHaveProperty("id");
  });

  it("allows a discussion without a user", async () => {
    const discussion = await seedDiscussion({ userId: null });
    expect(discussion).toBeDefined();
    expect(discussion!.userId).toBeNull();
  });
});

// update
describe("update(id, values)", () => {
  it("updates existing discussion", async () => {
    const created = await seedDiscussion({ title: "Old" });
    const updated = await discussionsRepository.update(created!.id, {
      title: "Updated",
    });
    expect(updated).toMatchObject({ id: created!.id, title: "Updated" });
  });

  it("returns undefined for missing id", async () => {
    const result = await discussionsRepository.update(99999, {
      title: "Ghost",
    });
    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  it("deletes an existing discussion", async () => {
    const discussion = await seedDiscussion({ title: "Delete me" });

    const deleted = await discussionsRepository.delete(discussion!.id);

    expect(deleted).toMatchObject({ id: discussion!.id, title: "Delete me" });
    expect(await discussionsRepository.getById(discussion!.id)).toBeUndefined();
  });

  it("returns undefined for missing id", async () => {
    expect(await discussionsRepository.delete(99999)).toBeUndefined();
  });
});

// getById
describe("getById(id)", () => {
  it("fetches discussion by primary key", async () => {
    const discussion = await seedDiscussion({ title: "Find me" });
    const result = await discussionsRepository.getById(discussion!.id);
    expect(result).toMatchObject({ id: discussion!.id, title: "Find me" });
  });

  it("returns undefined for missing id", async () => {
    expect(await discussionsRepository.getById(99999)).toBeUndefined();
  });
});

// upsertById
describe("upsertById(values)", () => {
  it("inserts new row when id is new", async () => {
    const book = await booksRepository.insert({
      title: "Upsert Book",
      langCode: "en",
      licenseStatement: "unknown",
    });
    const row = await discussionsRepository.upsertById({
      id: 500,
      title: "Upsert new",
      bookId: book!.id!,
    });
    expect(row).toMatchObject({ id: 500, title: "Upsert new" });
  });

  it("updates existing row on conflict", async () => {
    const created = await seedDiscussion({ title: "Old" });
    const upserted = await discussionsRepository.upsertById({
      id: created!.id,
      title: "Updated",
      bookId: created!.bookId,
    });
    expect(upserted).toMatchObject({
      id: created!.id,
      title: "Updated",
    });
  });
});

// constraint failures
describe("constraint failures", () => {
  it("throws when inserting without required title", async () => {
    await expect(
      discussionsRepository.insert({ bookId: 1 } as any),
    ).rejects.toThrow();
  });

  it("throws when inserting without required bookId", async () => {
    await expect(
      discussionsRepository.insert({ title: "No book" } as any),
    ).rejects.toThrow();
  });

  it("throws on invalid book foreign key", async () => {
    await expect(
      discussionsRepository.insert({
        title: "Bad FK",
        bookId: 99999,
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
