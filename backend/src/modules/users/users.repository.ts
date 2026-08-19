// -----------------------------------------------------------------------------
// User Repository
//
// Repository pattern for user entities. CRUD and lookup methods are
// implemented explicitly against the users table. All mutating methods use
// .returning() so the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (unique key):
//   - getByEmail(email)        → fetch user by email, return row
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { users } from "../../database/schema";
import type { userInsert, userSelect } from "../../database/schema";
import { eq } from "drizzle-orm";

export const usersRepository = {
  async getById(id: string): Promise<userSelect | undefined> {
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row;
  },

  async insert(values: userInsert): Promise<userSelect | undefined> {
    const [row] = await db.insert(users).values(values).returning();
    return row;
  },

  async update(
    id: string,
    values: Partial<Omit<userInsert, "id">>,
  ): Promise<userSelect | undefined> {
    const [row] = await db
      .update(users)
      .set(values)
      .where(eq(users.id, id))
      .returning();
    return row;
  },

  async delete(id: string): Promise<userSelect | undefined> {
    const [row] = await db.delete(users).where(eq(users.id, id)).returning();
    return row;
  },

  async upsertById(
    values: userInsert & { id: string },
  ): Promise<userSelect | undefined> {
    const [row] = await db
      .insert(users)
      .values(values)
      .onConflictDoUpdate({
        target: users.id,
        set: values,
      })
      .returning();
    return row;
  },

  async getByEmail(email: string): Promise<userSelect | undefined> {
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return row;
  },
};