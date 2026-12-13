// ---------------------------------------------------------------------------
// Topic Repository Tests
//
// Module: backend/src/modules/topics
// Description: topicsRepository CRUD, upsertById, findOrCreateByName
// (incl. tx), getByParentId, and getRootTopics. Setup: DB truncation
// (RESTART IDENTITY CASCADE) before each test.
// ---------------------------------------------------------------------------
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

describe("insert(values)", () => {
  it("creates and returns the topic row", async () => {
    const topic = await topicsRepository.insert({ name: "Magic" });
    expect(topic).toMatchObject({ name: "Magic", parentId: null });
    expect(topic).toHaveProperty("id");
  });
});

describe("update(id, values)", () => {
  it("updates existing topic", async () => {
    const created = await seedTopic({ name: "Old" });
    const updated = await topicsRepository.update(created!.id, {
      name: "Updated",
    });
    expect(updated).toMatchObject({ id: created!.id, name: "Updated" });
  });

  it("returns undefined for missing id", async () => {
    const result = await topicsRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

describe("delete(id)", () => {
  it("deletes existing topic", async () => {
    const topic = await seedTopic({ name: "ToDelete" });
    const deleted = await topicsRepository.delete(topic!.id);
    expect(deleted).toMatchObject({ id: topic!.id, name: "ToDelete" });
    expect(await topicsRepository.getById(topic!.id)).toBeUndefined();
  });

  it("returns undefined for missing id", async () => {
    const result = await topicsRepository.delete(99999);
    expect(result).toBeUndefined();
  });
});

describe("getById(id)", () => {
  it("fetches topic by primary key", async () => {
    const topic = await seedTopic({ name: "History" });
    const result = await topicsRepository.getById(topic!.id);
    expect(result).toMatchObject({ id: topic!.id, name: "History" });
  });

  it("returns undefined for missing id", async () => {
    expect(await topicsRepository.getById(99999)).toBeUndefined();
  });
});

describe("upsertById(values)", () => {
  it("inserts new row when id is new", async () => {
    const row = await topicsRepository.upsertById({
      id: 200,
      name: "New Topic",
      parentId: null,
    });
    expect(row).toMatchObject({ id: 200, name: "New Topic" });
  });

  it("updates existing row on conflict", async () => {
    const created = await seedTopic({ name: "Old Topic" });
    const upserted = await topicsRepository.upsertById({
      id: created!.id,
      name: "Updated Topic",
      parentId: null,
    });
    expect(upserted).toMatchObject({ id: created!.id, name: "Updated Topic" });
  });
});

describe("findOrCreateByName(name, tx?)", () => {
  it("creates topic when name does not exist (no tx)", async () => {
    const topic = await topicsRepository.findOrCreateByName("Romance");
    expect(topic).toMatchObject({ name: "Romance", parentId: null });
    expect(topic).toHaveProperty("id");
  });

  it("returns existing topic when name exists (no tx)", async () => {
    const existing = await seedTopic({ name: "Grace" });
    const topic = await topicsRepository.findOrCreateByName("Grace");
    expect(topic).toMatchObject({ id: existing!.id, name: "Grace" });
  });

  it("creates topic with transaction (tx branch)", async () => {
    await db.transaction(async (tx) => {
      const topic = await topicsRepository.findOrCreateByName("TxTopic", tx);
      expect(topic).toMatchObject({ name: "TxTopic", parentId: null });
      expect(topic).toHaveProperty("id");
    });
  });
});

describe("getByParentId(parentId)", () => {
  it("returns child topics", async () => {
    const parent = await seedTopic({ name: "Parent" });
    await topicsRepository.insert({ name: "Child", parentId: parent!.id });
    const list = await topicsRepository.getByParentId(parent!.id);
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("returns empty array for missing parent", async () => {
    const list = await topicsRepository.getByParentId(99999);
    expect(list).toEqual([]);
  });
});

describe("getRootTopics()", () => {
  it("returns root topics with no parent", async () => {
    await seedTopic({ name: "Root1" });
    await seedTopic({ name: "Root2" });
    const list = await topicsRepository.getRootTopics();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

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
