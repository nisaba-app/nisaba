// -----------------------------------------------------------------------------
// Comment Repository Unit Tests
//
// Module: backend/src/modules/comments
// Description: Unit-test suite for commentsRepository. Covers CRUD, lookup,
// hierarchy, and constraint failures against the comments table using Vitest.
//
// Setup:
//  - beforeEach truncates related tables with RESTART IDENTITY CASCADE.
//  - seedComment() creates a base comment with a supporting discussion.
//
// Repository methods tested:
//  - insert(values), update(id, values), delete(id), getById(id)
//  - upsertById(values)
//  - getByParentId(parentId)
//
// Query-object reads tested:
//  - searchComments({ filters: { userId } }), searchComments({ filters: { discussionId } })
//
// Notes:
//  - Happy paths, missing-id undefined returns, and constraint failures covered.
// -----------------------------------------------------------------------------
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { commentsRepository } from "./comments.repository";
import { discussionsRepository } from "../discussions/discussions.repository";
import { booksRepository } from "../books/books.repository";
import { searchComments } from "@/database/queries/comment.queries";
import { db } from "../../database/db";
import { sql } from "drizzle-orm";
import { users } from "@ft/shared/schema";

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

async function seedComment(
  overrides: Partial<{
    content: string;
    userId: string | null;
    discussionId: number | null;
    parentId: number | null;
  }> = {},
) {
  // Ensure a book and discussion exist for the required discussionId FK.
  const book = await booksRepository.insert({
    title: "Comment Book",
    langCode: "en",
    licenseStatement: "unknown",
  });
  const discussion = await discussionsRepository.insert({
    title: "Comment Discussion",
    bookId: book!.id,
  });
  const did: number = Number(discussion!.id ?? 0);
  return commentsRepository.insert({
    content: "Seed comment",
    userId: null,
    parentId: null,
    ...overrides,
    discussionId: did,
  });
}

// insert
describe("insert(values)", () => {
  it("creates and returns the comment row", async () => {
    const comment = await seedComment({ content: "Hello world" });
    expect(comment).toBeDefined();
    expect(comment!).toMatchObject({ content: "Hello world" });
    expect(comment!).toHaveProperty("id");
  });

  it("requires content", async () => {
    await expect(
      commentsRepository.insert({
        content: "",
        discussionId: 1,
      } as any),
    ).rejects.toThrow();
  });
});

// update
describe("update(id, values)", () => {
  it("updates existing comment", async () => {
    const created = await seedComment({ content: "Old" });
    const updated = await commentsRepository.update(created!.id, {
      content: "Updated",
    });
    expect(updated).toMatchObject({ id: created!.id, content: "Updated" });
  });

  it("returns undefined for missing id", async () => {
    const result = await commentsRepository.update(99999, { content: "Ghost" });
    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  it("soft deletes an existing comment", async () => {
    const comment = await seedComment({ content: "Delete me" });

    const deleted = await commentsRepository.deleteComment(comment!.id);

    expect(deleted).toMatchObject({
      id: comment!.id,
      content: "[deleted]",
    });

    expect(await commentsRepository.getById(comment!.id)).toMatchObject({
      id: comment!.id,
      content: "[deleted]",
    });
  });
});

// getById
describe("getById(id)", () => {
  it("fetches comment by primary key", async () => {
    const comment = await seedComment({ content: "Find me" });
    const result = await commentsRepository.getById(comment!.id);
    expect(result).toMatchObject({ id: comment!.id, content: "Find me" });
  });

  it("returns undefined for missing id", async () => {
    expect(await commentsRepository.getById(99999)).toBeUndefined();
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
    const discussion = await discussionsRepository.insert({
      title: "Upsert Discussion",
      bookId: book!.id,
    });
    const row = await commentsRepository.upsertById({
      id: 500,
      content: "Upsert new",
      discussionId: discussion!.id! as number,
    });
    expect(row).toMatchObject({ id: 500, content: "Upsert new" });
  });

  it("updates existing row on conflict", async () => {
    const created = await seedComment({ content: "Old" });
    const upserted = await commentsRepository.upsertById({
      id: created!.id,
      content: "Updated",
      discussionId: created!.discussionId! as number,
    });
    expect(upserted).toMatchObject({
      id: created!.id,
      content: "Updated",
    });
  });
});

// searchComments (filter: userId)
describe("searchComments({ filters: { userId } })", () => {
  it("returns comments for a user", async () => {
    // Insert a minimal user to satisfy the FK.
    await db.insert(users).values({
      id: "user-1",
      name: "Test",
      fullName: "Test User",
      email: "test@example.com",
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    await seedComment({ userId: "user-1" });
    const { data } = await searchComments({
      filters: { userId: "user-1" },
      pagination: { page: 1, pageSize: 10 },
    });
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(1);
  });

  it("returns empty array for missing user", async () => {
    const { data } = await searchComments({
      filters: { userId: "no-user" },
      pagination: { page: 1, pageSize: 10 },
    });
    expect(data).toEqual([]);
  });
});

// searchComments (filter: discussionId)
describe("searchComments({ filters: { discussionId } })", () => {
  it("returns comments for a discussion", async () => {
    const comment = await seedComment({ content: "Disc comment" });
    const { data } = await searchComments({
      filters: { discussionId: comment!.discussionId! },
      pagination: { page: 1, pageSize: 10 },
    });
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(1);
  });

  it("returns empty array for missing discussion", async () => {
    const { data } = await searchComments({
      filters: { discussionId: 99999 },
      pagination: { page: 1, pageSize: 10 },
    });
    expect(data).toEqual([]);
  });
});

// getByParentId
describe("getByParentId(parentId)", () => {
  it("returns reply comments", async () => {
    const parent = await seedComment({ content: "Parent" });
    await commentsRepository.insert({
      content: "Child reply",
      discussionId: parent!.discussionId! as number,
      parentId: parent!.id,
    });
    const list = await commentsRepository.getByParentId(parent!.id);
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("returns empty array for missing parent", async () => {
    const list = await commentsRepository.getByParentId(99999);
    expect(list).toEqual([]);
  });
});

// constraint failures
describe("constraint failures", () => {
  it("throws when inserting without required discussionId", async () => {
    await expect(
      commentsRepository.insert({ content: "No discussion" } as any),
    ).rejects.toThrow();
  });

  it("throws when inserting without required content", async () => {
    await expect(
      commentsRepository.insert({
        content: "",
        discussionId: 1,
      } as any),
    ).rejects.toThrow();
  });

  it("throws on invalid discussion foreign key", async () => {
    await expect(
      commentsRepository.insert({
        content: "Bad FK",
        discussionId: 99999,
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
