// -----------------------------------------------------------------------------
// Agent Repository
//
// Repository pattern for agent entities using composition with a shared base.
// Core CRUD (insert, update, delete, getById, upsertById) is provided by
// createBaseRepository, imported from @/lib/repository/base.
// Entity-specific methods handle unique key lookups and relations.
//
// Composition structure:
//   1. const base = createBaseRepository(table)  ← Core CRUD
//   2. export const entityRepository = { ...base, ... }  ← + entity methods
//
// Methods provided by base (all use .returning()):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (written per-repository):
//   - getByPgId(pgId)          → lookup by pg_id
//   - upsertByPgId(values)     → upsert by pg_id
//   - findByName(name)          → search by name
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { agents } from "../../database/schema";
import type { agentInsert, agentSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";
import { createBaseRepository } from "../../lib/repository/base";

type AgentId = agentSelect["id"];
type AgentUpdate = Partial<Omit<agentInsert, "id" | "createdAt">>;

const base = createBaseRepository(agents);

export const agentsRepository = {
  ...base,

  async getByPgId(pgId: number): Promise<agentSelect | undefined> {
    const [row] = await db
      .select()
      .from(agents)
      .where(eq(agents.pg_id, pgId))
      .returning();
    return row;
  },

  async upsertByPgId(values: agentInsert): Promise<agentSelect | undefined> {
    const [row] = await db
      .insert(agents)
      .values(values)
      .onConflictDoUpdate({
        target: agents.pg_id,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },

  async findByName(name: string): Promise<agentSelect[]> {
    const [rows] = await db
      .select()
      .from(agents)
      .where(eq(agents.name, name))
      .returning();
    return rows;
  },
};
