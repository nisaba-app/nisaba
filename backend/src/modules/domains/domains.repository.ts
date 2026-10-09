// -----------------------------------------------------------------------------
// Domain Repository
//
// Repository pattern for domain entities. CRUD and lookup methods are
// implemented explicitly against the domains table. All mutating methods use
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
//   - getByName(name)          → fetch domain by name, return row
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { domains } from "../../database/schema";
import type { domainsInsert, domainsSelect } from "../../database/schema";
import { eq } from "drizzle-orm";

export const domainsRepository = {
  async getById(id: number): Promise<domainsSelect | undefined> {
    const [row] = await db
      .select()
      .from(domains)
      .where(eq(domains.id, id))
      .limit(1);
    return row;
  },

  async insert(values: domainsInsert): Promise<domainsSelect | undefined> {
    const [row] = await db.insert(domains).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<domainsInsert, "id">>,
  ): Promise<domainsSelect | undefined> {
    const [row] = await db
      .update(domains)
      .set(values)
      .where(eq(domains.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<domainsSelect | undefined> {
    const [row] = await db
      .delete(domains)
      .where(eq(domains.id, id))
      .returning();
    return row;
  },

  async upsertById(
    values: domainsInsert & { id: number },
  ): Promise<domainsSelect | undefined> {
    const [row] = await db
      .insert(domains)
      .values(values)
      .onConflictDoUpdate({
        target: domains.id,
        set: values,
      })
      .returning();
    return row;
  },

  // async getByName(name: string): Promise<domainsSelect | undefined> {
  //   const [row] = await db
  //     .select()
  //     .from(domains)
  //     .where(eq(domains.name, name))
  //     .limit(1);
  //   return row;
  // },
};
