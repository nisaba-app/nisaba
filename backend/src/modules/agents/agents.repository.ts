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
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { agents } from "../../database/schema";
import type { agentInsert, agentSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";

export const agentsRepository = {
  async getById(id: number): Promise<agentSelect | undefined> {
    const [row] = await db
      .select()
      .from(agents)
      .where(eq(agents.id, id))
      .limit(1);
    return row;
  },

  async insert(values: agentInsert): Promise<agentSelect | undefined> {
    const [row] = await db.insert(agents).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<agentInsert, "id">>,
  ): Promise<agentSelect | undefined> {
    const [row] = await db
      .update(agents)
      .set(values)
      .where(eq(agents.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<agentSelect | undefined> {
    const [row] = await db.delete(agents).where(eq(agents.id, id)).returning();
    return row;
  },

  async upsertById(
    values: agentInsert & { id: number },
  ): Promise<agentSelect | undefined> {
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

  async getByPgId(pgId: number): Promise<agentSelect | undefined> {
    const [row] = await db
      .select()
      .from(agents)
      .where(eq(agents.pg_id, pgId))
      .limit(1);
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
    return db.select().from(agents).where(eq(agents.name, name));
  },
};