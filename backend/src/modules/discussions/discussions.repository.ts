// -----------------------------------------------------------------------------
// Discussion Repository
//
// Repository pattern for discussion entities. CRUD and lookup methods are
// implemented explicitly against the discussions table. All mutating methods
// use .returning() so the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (relations):
//   - getByBookId(bookId)      → fetch discussions for a book
//   - getByUserId(userId)      → fetch discussions by user
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { discussions } from "../../database/schema";
import type { discussionInsert, discussionSelect } from "../../database/schema";
import { eq } from "drizzle-orm";

export const discussionsRepository = {
  async getById(id: number): Promise<discussionSelect | undefined> {
    const [row] = await db
      .select()
      .from(discussions)
      .where(eq(discussions.id, id))
      .limit(1);
    return row;
  },

  async insert(values: discussionInsert): Promise<discussionSelect | undefined> {
    const [row] = await db.insert(discussions).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<discussionInsert, "id">>,
  ): Promise<discussionSelect | undefined> {
    const [row] = await db
      .update(discussions)
      .set(values)
      .where(eq(discussions.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<discussionSelect | undefined> {
    const [row] = await db
      .delete(discussions)
      .where(eq(discussions.id, id))
      .returning();
    return row;
  },

  async upsertById(
    values: discussionInsert & { id: number },
  ): Promise<discussionSelect | undefined> {
    const [row] = await db
      .insert(discussions)
      .values(values)
      .onConflictDoUpdate({
        target: discussions.id,
        set: values,
      })
      .returning();
    return row;
  },

  async getByBookId(bookId: number): Promise<discussionSelect[]> {
    return db
      .select()
      .from(discussions)
      .where(eq(discussions.book_id, bookId));
  },

  async getByUserId(userId: string): Promise<discussionSelect[]> {
    return db
      .select()
      .from(discussions)
      .where(eq(discussions.user_id, userId));
  },
};