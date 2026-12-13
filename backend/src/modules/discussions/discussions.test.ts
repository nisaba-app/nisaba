// ---------------------------------------------------------------------------
// Discussion Repository Tests
//
// Module: backend/src/modules/discussions
// Description: discussionsRepository CRUD and upsertById, including
// creating a discussion without a user. Setup: DB truncation
// (RESTART IDENTITY CASCADE) before each test.
// ---------------------------------------------------------------------------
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
