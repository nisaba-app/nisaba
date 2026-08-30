// -----------------------------------------------------------------------------
// Topic Repository
//
// Repository pattern for topic entities. CRUD and lookup methods are
// implemented explicitly against the topics table. All mutating methods use
// .returning() so the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (hierarchy and unique key):
//   - getByName(name)          → fetch topics by name
//   - getByParentId(parentId)  → fetch children of a topic
//   - getRootTopics()          → fetch topics with no parent (roots)
//   - findOrCreateByName(name, tx?)  → lookup/create topic (optional transaction)
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import type { PgTransaction } from "drizzle-orm/pg-core";
import { topics } from "../../database/schema";
import type { topicsInsert, topicsSelect } from "../../database/schema";
import { eq, isNull } from "drizzle-orm";
type Tx = PgTransaction<any, any, any>;

export const topicsRepository = {
  async getById(id: number): Promise<topicsSelect | undefined> {
    const [row] = await db
      .select()
      .from(topics)
      .where(eq(topics.id, id))
      .limit(1);
    return row;
  },

  async insert(values: topicsInsert): Promise<topicsSelect | undefined> {
    const [row] = await db.insert(topics).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<topicsInsert, "id">>,
  ): Promise<topicsSelect | undefined> {
    const [row] = await db
      .update(topics)
      .set(values)
      .where(eq(topics.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<topicsSelect | undefined> {
    const [row] = await db.delete(topics).where(eq(topics.id, id)).returning();
    return row;
  },

  async upsertById(
    values: topicsInsert & { id: number },
  ): Promise<topicsSelect | undefined> {
    const [row] = await db
      .insert(topics)
      .values(values)
      .onConflictDoUpdate({
        target: topics.id,
        set: values,
      })
      .returning();
    return row;
  },

  // async getByName(name: string, tx?: Tx): Promise<topicsSelect[]> {
  //   const client = tx ?? db;
  //   return client.select().from(topics).where(eq(topics.name, name));
  // },

  async findOrCreateByName(name: string, tx?: Tx): Promise<topicsSelect> {
    const client = tx ?? db;
    const [existing] = await client
      .select()
      .from(topics)
      .where(eq(topics.name, name))
      .limit(1);
    if (existing) return existing;
    const [newTopic] = await client
      .insert(topics)
      .values({ name, parentId: null })
      .returning();
    return newTopic!;
  },

  async getByParentId(parentId: number): Promise<topicsSelect[]> {
    return db.select().from(topics).where(eq(topics.parentId, parentId));
  },

  async getRootTopics(): Promise<topicsSelect[]> {
    return db.select().from(topics).where(isNull(topics.parentId));
  },
};
