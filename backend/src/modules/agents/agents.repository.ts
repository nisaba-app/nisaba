// -----------------------------------------------------------------------------
// Agent Repository
//
// Repository pattern for agent entities. CRUD and lookup methods are
// implemented explicitly against the agents table. All mutating methods use
// .returning() so the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (unique keys and relations):
//   - getByPgId(pgId)          → fetch by pg_id, return row
//   - upsertByPgId(values)     → insert or update by pg_id, return row
//   - findByName(name)         → fetch all agents with the given name
//   - findOrCreateByName(name, tx?)  → lookup/create agent (optional transaction)
// -----------------------------------------------------------------------------
import { db } from "@/database/db";
import type { PgTransaction } from "drizzle-orm/pg-core";
import { agents } from "@ft/shared";
import type { AgentRow, CreateAgentRow, UpdateAgentRow } from "@ft/shared";
import { eq, sql } from "drizzle-orm";
import type { SearchParams } from "@/database/queries/search-engine";

type Tx = PgTransaction<any, any, any>;

export const agentsRepository = {
  async insert(values: CreateAgentRow): Promise<AgentRow | undefined> {
    const [row] = await db.insert(agents).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: UpdateAgentRow,
  ): Promise<AgentRow | undefined> {
    const [row] = await db
      .update(agents)
      .set(values)
      .where(eq(agents.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<AgentRow | undefined> {
    const [row] = await db.delete(agents).where(eq(agents.id, id)).returning();
    return row;
  },

  async upsertById(
    values: CreateAgentRow & { id: number },
  ): Promise<AgentRow | undefined> {
    const [row] = await db
      .insert(agents)
      .values(values)
      .onConflictDoUpdate({
        target: agents.id,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },

  async getById(id: number): Promise<AgentRow | undefined> {
    const [row] = await db
      .select()
      .from(agents)
      .where(eq(agents.id, id))
      .limit(1);
    return row;
  },

  async getByPgId(pgId: number): Promise<AgentRow | undefined> {
    const [row] = await db
      .select()
      .from(agents)
      .where(eq(agents.pgId, pgId))
      .limit(1);
    return row;
  },

  async upsertByPgId(values: CreateAgentRow): Promise<AgentRow | undefined> {
    const [row] = await db
      .insert(agents)
      .values(values)
      .onConflictDoUpdate({
        target: agents.pgId,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },

  // async findByName(name: string, tx?: Tx): Promise<agentSelect[]> {
  //   const client = tx ?? db;
  //   return client.select().from(agents).where(eq(agents.name, name));
  // },

  async findOrCreateByName(name: string, tx?: Tx): Promise<AgentRow> {
    const client = tx ?? db;
    const existing = await client
      .select()
      .from(agents)
      .where(eq(agents.name, name))
      .limit(1);
    if (existing[0]) return existing[0];
    const [newAgent] = await client.insert(agents).values({ name }).returning();
    return newAgent!;
  },
};
