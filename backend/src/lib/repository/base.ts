// -----------------------------------------------------------------------------
// Base Repository Utility
//
// Provides type-safe CRUD operations for any Drizzle table with an `id` column.
// Uses composition: each entity repository imports and spreads the base,
// then adds entity-specific methods (getByPgId, getByEmail, etc.).
//
// Usage:
//   import { createBaseRepository } from "@/lib/repository/base";
//   import { agents } from "@/database/schema";
//   const base = createBaseRepository(agents);
//   export const agentsRepository = { ...base, async getByPgId(pgId) { ... } };
//
// Methods provided:
//   - insert(values)           -> create new row
//   - update(id, values)       -> update by primary key
//   - delete(id)               -> delete by primary key
//   - getById(id)              -> fetch by primary key
//   - upsertById(values)       -> insert or update by primary key
//
// Entity-specific methods (unique keys, relations) live in each repository.
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { type AnyPgColumn, type PgTable } from "drizzle-orm/pg-core";
import { eq, sql } from "drizzle-orm";
import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type TableSelect<T extends PgTable> = InferSelectModel<T>;
export type TableInsert<T extends PgTable> = InferInsertModel<T>;
export type TableId<T extends PgTable> =
  TableSelect<T> extends { id: infer IdType } ? IdType : never;

export interface BaseRepository<
  TTable extends PgTable & { id: AnyPgColumn },
  TSelect = TableSelect<TTable>,
  TInsert = TableInsert<TTable>,
  TId = TableId<TTable>,
> {
  insert: (values: TInsert) => Promise<TSelect | undefined>;
  update: (
    id: TId,
    values: Partial<Omit<TInsert, "id" | "createdAt">>,
  ) => Promise<TSelect | undefined>;
  delete: (id: TId) => Promise<TSelect | undefined>;
  getById: (id: TId) => Promise<TSelect | undefined>;
  upsertById: (values: TInsert & { id: TId }) => Promise<TSelect | undefined>;
}

export function createBaseRepository<
  TTable extends PgTable & { id: AnyPgColumn },
>(table: TTable): BaseRepository<TTable> {
  const idCol = table.id;

  return {
    async insert(values) {
      const [row] = await db.insert(table).values(values).returning();
      return row;
    },

    async update(id, values) {
      const [row] = await db
        .update(table)
        .set({ ...values, updatedAt: sql`NOW()` })
        .where(eq(idCol, id))
        .returning();
      return row;
    },

    async delete(id) {
      const [row] = await db.delete(table).where(eq(idCol, id)).returning();
      return row;
    },

    async getById(id) {
      const [row] = await db
        .select()
        .from(table)
        .where(eq(idCol, id))
        .limit(1)
        .returning();
      return row;
    },

    async upsertById(values) {
      const [row] = await db
        .insert(table)
        .values(values)
        .onConflictDoUpdate({
          target: idCol,
          set: { ...values, updatedAt: sql`NOW()` },
        })
        .returning();
      return row;
    },
  };
}
