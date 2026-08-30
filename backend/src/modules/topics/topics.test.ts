// -----------------------------------------------------------------------------
// Topic Repository Unit Tests
//
// Module: backend/src/modules/topics
// Description: Unit-test suite for topicsRepository. Covers CRUD, upsert,
// hierarchy lookup, root topics, and find-or-create against the topics table.
//
// Setup:
//  - beforeEach truncates related tables (topics, books, agents, etc.)
//   with RESTART IDENTITY CASCADE for isolation.
//  - seedTopic() creates a base topic for reuse.
//
// Repository methods tested:
//  - insert(values)
//  - update(id, values)
//  - delete(id)
//  - getById(id)
//  - upsertById(values)
//  - findOrCreateByName(name, tx?)
//  - getByParentId(parentId)
//  - getRootTopics()
//
// Notes:
//  - Tests include happy paths, missing-id undefined returns, and
//   constraint failure branches.
// -----------------------------------------------------------------------------
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { topicsRepository } from "./topics.repository";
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

function seedTopic(
  overrides: Partial<{ name: string; parentId: number | null }> = {},
) {
  return topicsRepository.insert({
    name: "Seed Topic",
    parentId: null,
    ...overrides,
  });
}

// insert
describe("insert(values)", () => {
  // 1
  it("creates and returns the topic row", async () => {
    const topic = await topicsRepository.insert({ name: "Magic" });
    expect(topic).toMatchObject({ name: "Magic", parentId: null });
    expect(topic).toHaveProperty("id");
  });

  // 2
  it("throws when inserting without required name", async () => {
    await expect(
      topicsRepository.insert({ parentId: null } as any),
    ).rejects.toThrow();
  });
});

// update
describe("update(id, values)", () => {
  // 1
  it("updates existing topic", async () => {
    const created = await seedTopic({ name: "Old" });
    const updated = await topicsRepository.update(created!.id, {
      name: "Updated",
    });
    expect(updated).toMatchObject({ id: created!.id, name: "Updated" });
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await topicsRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  // 1
  it("deletes existing topic", async () => {
    const topic = await seedTopic({ name: "ToDelete" });
    const deleted = await topicsRepository.delete(topic!.id);
    expect(deleted).toMatchObject({ id: topic!.id, name: "ToDelete" });
    expect(await topicsRepository.getById(topic!.id)).toBeUndefined();
  });

  // 2
  it("returns undefined for missing id", async () => {
    const result = await topicsRepository.delete(99999);
    expect(result).toBeUndefined();
  });
});

// getById
describe("getById(id)", () => {
  // 1
  it("fetches topic by primary key", async () => {
    const topic = await seedTopic({ name: "History" });
    const result = await topicsRepository.getById(topic!.id);
    expect(result).toMatchObject({ id: topic!.id, name: "History" });
  });

  // 2
  it("returns undefined for missing id", async () => {
    expect(await topicsRepository.getById(99999)).toBeUndefined();
  });
});

// upsertById
describe("upsertById(values)", () => {
  // 1
  it("inserts new row when id is new", async () => {
    const row = await topicsRepository.upsertById({
      id: 200,
      name: "New Topic",
      parentId: null,
    });
    expect(row).toMatchObject({ id: 200, name: "New Topic" });
  });

  // 2
  it("updates existing row on conflict", async () => {
    const created = await seedTopic({ name: "Old Topic" });
    const upserted = await topicsRepository.upsertById({
      id: created!.id,
      name: "Updated Topic",
      parentId: null,
    });
    expect(upserted).toMatchObject({ id: created!.id, name: "Updated Topic" });
  });

  // 3
  it("throws when upserting by id with missing name", async () => {
    await expect(
      topicsRepository.upsertById({ id: 1, parentId: null } as any),
    ).rejects.toThrow();
  });
});

// findOrCreateByName
describe("findOrCreateByName(name, tx?)", () => {
  // 1
  it("creates topic when name does not exist (no tx)", async () => {
    const topic = await topicsRepository.findOrCreateByName("Romance");
    expect(topic).toMatchObject({ name: "Romance", parentId: null });
    expect(topic).toHaveProperty("id");
  });

  // 2
  it("returns existing topic when name exists (no tx)", async () => {
    const existing = await seedTopic({ name: "Grace" });
    const topic = await topicsRepository.findOrCreateByName("Grace");
    expect(topic).toMatchObject({ id: existing!.id, name: "Grace" });
  });

  // 3
  it("creates topic with transaction (tx branch)", async () => {
    await db.transaction(async (tx) => {
      const topic = await topicsRepository.findOrCreateByName("TxTopic", tx);
      expect(topic).toMatchObject({ name: "TxTopic", parentId: null });
      expect(topic).toHaveProperty("id");
    });
  });
});

// getByParentId
describe("getByParentId(parentId)", () => {
  // 1
  it("returns child topics", async () => {
    const parent = await seedTopic({ name: "Parent" });
    await topicsRepository.insert({ name: "Child", parentId: parent!.id });
    const list = await topicsRepository.getByParentId(parent!.id);
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  // 2
  it("returns empty array for missing parent", async () => {
    const list = await topicsRepository.getByParentId(99999);
    expect(list).toEqual([]);
  });
});

// getRootTopics
describe("getRootTopics()", () => {
  // 1
  it("returns root topics with no parent", async () => {
    await seedTopic({ name: "Root1" });
    await seedTopic({ name: "Root2" });
    const list = await topicsRepository.getRootTopics();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  // 2
  it("excludes child topics", async () => {
    const parent = await seedTopic({ name: "ParentRoot" });
    await topicsRepository.insert({ name: "ChildTopic", parentId: parent!.id });
    const list = await topicsRepository.getRootTopics();
    const names = list.map((t) => t.name);
    expect(names).not.toContain("ChildTopic");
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
