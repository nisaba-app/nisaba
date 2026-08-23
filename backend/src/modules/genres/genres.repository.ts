// -----------------------------------------------------------------------------
// Genre Repository
//
// Repository pattern for genre entities. CRUD and lookup methods are
// implemented explicitly against the genres table. All mutating methods use
// .returning() so the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (unique key and relation):
//   - getByName(name)          → fetch genre by name, return row
//   - getByDomainId(domainId)  → fetch genres belonging to a domain
//   - findOrCreateByName(name, domainId, tx?)  → lookup/create genre (optional transaction)
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import type { PgTransaction } from "drizzle-orm/pg-core";
import { genres } from "../../database/schema";
import type { genreInsert, genreSelect } from "../../database/schema";
import { eq } from "drizzle-orm";
type Tx = PgTransaction<any, any, any>;

export const genresRepository = {
  async getById(id: number): Promise<genreSelect | undefined> {
    const [row] = await db
      .select()
      .from(genres)
      .where(eq(genres.id, id))
      .limit(1);
    return row;
  },

  async insert(values: genreInsert): Promise<genreSelect | undefined> {
    const [row] = await db.insert(genres).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<genreInsert, "id">>,
  ): Promise<genreSelect | undefined> {
    const [row] = await db
      .update(genres)
      .set(values)
      .where(eq(genres.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<genreSelect | undefined> {
    const [row] = await db.delete(genres).where(eq(genres.id, id)).returning();
    return row;
  },

  async upsertById(
    values: genreInsert & { id: number },
  ): Promise<genreSelect | undefined> {
    const [row] = await db
      .insert(genres)
      .values(values)
      .onConflictDoUpdate({
        target: genres.id,
        set: values,
      })
      .returning();
    return row;
  },

  async getByName(name: string, tx?: Tx): Promise<genreSelect | undefined> {
    const client = tx ?? db;
    const [row] = await client
      .select()
      .from(genres)
      .where(eq(genres.name, name))
      .limit(1);
    return row;
  },

  async findOrCreateByName(
    name: string,
    domainId: number,
    tx?: Tx,
  ): Promise<genreSelect> {
    const client = tx ?? db;
    const [existing] = await client
      .select()
      .from(genres)
      .where(eq(genres.name, name))
      .limit(1);
    if (existing) return existing;
    const [newGenre] = await client
      .insert(genres)
      .values({ name, domainId })
      .returning();
    return newGenre!;
  },

  async getByDomainId(domainId: number): Promise<genreSelect[]> {
    return db.select().from(genres).where(eq(genres.domainId, domainId));
  },
};
