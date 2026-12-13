// ---------------------------------------------------------------------------
// Agent Repository Tests
//
// Module: backend/src/modules/agents
// Description: agentsRepository CRUD, getByPgId, upsertById/PgId, and
// findOrCreateByName (incl. tx), plus duplicate-pgId rejection.
// Setup: DB truncation (RESTART IDENTITY CASCADE) before each test.
// ---------------------------------------------------------------------------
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

describe("insert(values)", () => {
  it("creates and returns the agent row", async () => {
    const agent = await agentsRepository.insert({
      name: "Alice",
      bio: "Alice's bio",
    });

    expect(agent).toMatchObject({ name: "Alice", bio: "Alice's bio" });
    expect(agent).toHaveProperty("id");
  });
});

describe("update(id, values)", () => {
  it("updates existing agent", async () => {
    const created = await seedAgent({ name: "Bob" });
    const updated = await agentsRepository.update(created!.id, {
      name: "Bob Updated",
      bio: "New bio",
    });

    expect(updated).toMatchObject({ id: created!.id, name: "Bob Updated" });
  });
  it("returns undefined for missing id", async () => {
    const result = await agentsRepository.update(99999, { name: "Ghost" });
    expect(result).toBeUndefined();
  });
});

describe("delete(id)", () => {
  it("deletes existing agent", async () => {
    const agent = await seedAgent({ name: "Charlie" });
    const deleted = await agentsRepository.delete(agent!.id);

    expect(deleted).toMatchObject({ id: agent!.id, name: "Charlie" });
    expect(await agentsRepository.getById(agent!.id)).toBeUndefined();
  });
  it("returns undefined for missing id", async () => {
    const result = await agentsRepository.delete(99999);

    expect(result).toBeUndefined();
  });
});

describe("getById(id)", () => {
  it("fetches agent by primary key", async () => {
    const agent = await seedAgent({ name: "Diana" });
    const result = await agentsRepository.getById(agent!.id);

    expect(result).toMatchObject({ id: agent!.id, name: "Diana" });
  });
  it("returns undefined for missing id", async () => {
    const result = await agentsRepository.getById(99999);

    expect(result).toBeUndefined();
  });
});

describe("getByPgId(pgId)", () => {
  it("fetches agent by Project Gutenberg id", async () => {
    await seedAgent({ name: "Edgar", pgId: 42 });
    const result = await agentsRepository.getByPgId(42);

    expect(result).toMatchObject({ name: "Edgar", pgId: 42 });
  });
  it("returns undefined for missing pg_id", async () => {
    const result = await agentsRepository.getByPgId(99999);

    expect(result).toBeUndefined();
  });
});

describe("upsertById(values)", () => {
  it("inserts new row when id is new", async () => {
    const row = await agentsRepository.upsertById({
      id: 100,
      name: "New Agent",
    });

    expect(row).toMatchObject({ id: 100, name: "New Agent" });
  });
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

describe("upsertByPgId(values)", () => {
  it("inserts new row when pgId is new", async () => {
    const row = await agentsRepository.upsertByPgId({
      name: "Pg Agent",
      pgId: 55,
    });

    expect(row).toMatchObject({ name: "Pg Agent", pgId: 55 });
  });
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

describe("findOrCreateByName(name, tx?)", () => {
  it("creates agent when name does not exist (no tx)", async () => {
    const agent = await agentsRepository.findOrCreateByName("Frank");

    expect(agent).toMatchObject({ name: "Frank" });
    expect(agent).toHaveProperty("id");
  });
  it("returns existing agent when name exists (no tx)", async () => {
    const existing = await seedAgent({ name: "Grace" });
    const agent = await agentsRepository.findOrCreateByName("Grace");

    expect(agent).toMatchObject({ id: existing!.id, name: "Grace" });
  });
  it("creates agent with transaction (tx branch)", async () => {
    await db.transaction(async (tx) => {
      const agent = await agentsRepository.findOrCreateByName("TxAgent", tx);

      expect(agent).toMatchObject({ name: "TxAgent" });
      expect(agent).toHaveProperty("id");
    });
  });
});

describe("constraint failures", () => {
  it("throws on duplicate pg_id", async () => {
    await seedAgent({ name: "DupPg", pgId: 99 });
    await expect(
      agentsRepository.insert({ name: "DupPg2", pgId: 99 }),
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
