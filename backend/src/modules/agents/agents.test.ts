// -----------------------------------------------------------------------------
// Agent Repository Unit Tests
//
// Module: backend/src/modules/agents
// Description: Unit-test suite for agentsRepository. Covers CRUD and
// upsert operations against the agents table using Vitest.
//
// Setup:
//  - beforeEach truncates related tables (agents, books, users, etc.)
//   with RESTART IDENTITY CASCADE for isolation.
//  - seedAgent() creates a base agent for reuse.
//
// Repository methods tested:
//  - insert(values)
//  - update(id, values)
//  - delete(id)
//  - getById(id)
//  - getByPgId(pgId)
//  - upsertById(values)
//  - upsertByPgId(values)
//  - findOrCreateByName(name, tx?)
//
// Notes:
//  - Tests include happy paths, missing-id undefined returns, and
//   transaction (tx) branches for findOrCreateByName.
// -----------------------------------------------------------------------------
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { agentsRepository } from "./agents.repository";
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

function seedAgent(
  overrides: Partial<{ name: string; pgId: number; bio: string }> = {},
) {
  return agentsRepository.insert({ name: "Seed", ...overrides });
}

// insert
describe("insert(values)", () => {
  // 1
  it("creates and returns the agent row", async () => {
    const agent = await agentsRepository.insert({
      name: "Alice",
      bio: "Alice's bio",
    });

    expect(agent).toMatchObject({ name: "Alice", bio: "Alice's bio" });
    expect(agent).toHaveProperty("id");
  });
});

// update
describe("update(id, values)", () => {
  // 1
  it("updates existing agent", async () => {
    const created = await seedAgent({ name: "Bob" });
    const updated = await agentsRepository.update(created!.id, {
      name: "Bob Updated",
      bio: "New bio",
    });

    expect(updated).toMatchObject({ id: created!.id, name: "Bob Updated" });
  });
  // 2
  it("returns undefined for missing id", async () => {
    const result = await agentsRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

// delete
describe("delete(id)", () => {
  // 1
  it("deletes existing agent", async () => {
    const agent = await seedAgent({ name: "Charlie" });
    const deleted = await agentsRepository.delete(agent!.id);

    expect(deleted).toMatchObject({ id: agent!.id, name: "Charlie" });
    expect(await agentsRepository.getById(agent!.id)).toBeUndefined();
  });
  // 2
  it("returns undefined for missing id", async () => {
    const result = await agentsRepository.delete(99999);

    expect(result).toBeUndefined();
  });
});

// getById
describe("getById(id)", () => {
  // 1
  it("fetches agent by primary key", async () => {
    const agent = await seedAgent({ name: "Diana" });
    const result = await agentsRepository.getById(agent!.id);

    expect(result).toMatchObject({ id: agent!.id, name: "Diana" });
  });
  // 2
  it("returns undefined for missing id", async () => {
    const result = await agentsRepository.getById(99999);

    expect(result).toBeUndefined();
  });
});

// getByPgId
describe("getByPgId(pgId)", () => {
  // 1
  it("fetches agent by Project Gutenberg id", async () => {
    await seedAgent({ name: "Edgar", pgId: 42 });
    const result = await agentsRepository.getByPgId(42);

    expect(result).toMatchObject({ name: "Edgar", pgId: 42 });
  });
  // 2
  it("returns undefined for missing pg_id", async () => {
    const result = await agentsRepository.getByPgId(99999);

    expect(result).toBeUndefined();
  });
});

// upsertById
describe("upsertById(values)", () => {
  // 1
  it("inserts new row when id is new", async () => {
    const row = await agentsRepository.upsertById({
      id: 100,
      name: "New Agent",
    });

    expect(row).toMatchObject({ id: 100, name: "New Agent" });
  });
  // 2
  it("updates existing row on conflict (update branch)", async () => {
    const created = await seedAgent({ name: "Old Name" });

    const upserted = await agentsRepository.upsertById({
      id: created!.id,
      name: "Updated Name",
      bio: "Updated bio",
    });

    expect(upserted).toMatchObject({
      id: created!.id,
      name: "Updated Name",
      bio: "Updated bio",
    });
    expect(upserted!.updatedAt).toBeDefined();
  });
});

// upsertByPgId
describe("upsertByPgId(values)", () => {
  // 1
  it("inserts new row when pgId is new", async () => {
    const row = await agentsRepository.upsertByPgId({
      name: "Pg Agent",
      pgId: 55,
    });

    expect(row).toMatchObject({ name: "Pg Agent", pgId: 55 });
  });
  // 2
  it("updates existing row on pgId conflict (update branch)", async () => {
    await seedAgent({ name: "First", pgId: 77 });

    const upserted = await agentsRepository.upsertByPgId({
      name: "Updated",
      pgId: 77,
      birthDate: 1990,
    });

    expect(upserted).toMatchObject({
      name: "Updated",
      pgId: 77,
      birthDate: 1990,
    });
    expect(upserted!.updatedAt).toBeDefined();
  });
});

// findOrCreateByName
describe("findOrCreateByName(name, tx?)", () => {
  // 1
  it("creates agent when name does not exist (no tx)", async () => {
    const agent = await agentsRepository.findOrCreateByName("Frank");

    expect(agent).toMatchObject({ name: "Frank" });
    expect(agent).toHaveProperty("id");
  });
  // 2
  it("returns existing agent when name exists (no tx)", async () => {
    const existing = await seedAgent({ name: "Grace" });
    const agent = await agentsRepository.findOrCreateByName("Grace");

    expect(agent).toMatchObject({ id: existing!.id, name: "Grace" });
  });
  // 3
  it("creates agent with transaction (tx branch)", async () => {
    await db.transaction(async (tx) => {
      const agent = await agentsRepository.findOrCreateByName("TxAgent", tx);

      expect(agent).toMatchObject({ name: "TxAgent" });
      expect(agent).toHaveProperty("id");
    });
  });
  // 4
  it("returns existing agent with transaction (tx branch)", async () => {
    const existing = await seedAgent({ name: "TxGrace" });
    await db.transaction(async (tx) => {
      const agent = await agentsRepository.findOrCreateByName("TxGrace", tx);

      expect(agent).toMatchObject({ id: existing!.id, name: "TxGrace" });
    });
  });
});

// invalid input failures
describe("constraint failures", () => {
  it("throws when inserting without required name", async () => {
    await expect(agentsRepository.insert({} as any)).rejects.toThrow();
  });

  it("throws on duplicate pg_id", async () => {
    await seedAgent({ name: "DupPg", pgId: 99 });
    await expect(
      agentsRepository.insert({ name: "DupPg2", pgId: 99 }),
    ).rejects.toThrow();
  });

  it("throws when upserting by id with missing name", async () => {
    await expect(
      agentsRepository.upsertById({ id: 1 } as any),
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
