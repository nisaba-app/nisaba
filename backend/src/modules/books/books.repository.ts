// -----------------------------------------------------------------------------
// Book Repository
//
// Repository pattern for book entities. CRUD and lookup methods are implemented
// explicitly against the books table. All mutating methods use .returning() so
// the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (Project Gutenberg unique key):
//   - getByPgId(pgId)          → fetch by pg_id, return row
//   - upsertByPgId(values)     → insert or update by pg_id, return row
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { books } from "@ft/shared/schema";
import type { booksInsert, booksSelect } from "@ft/shared/schema";
import { eq, sql } from "drizzle-orm";
import { removeCachedImage } from "@/lib/images/cached-image-paths";

export const booksRepository = {
  async getById(id: number): Promise<booksSelect | undefined> {
    const [row] = await db
      .select()
      .from(books)
      .where(eq(books.id, id))
      .limit(1);
    return row;
  },

  async insert(values: booksInsert): Promise<booksSelect | undefined> {
    const [row] = await db.insert(books).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<booksInsert, "id">>,
  ): Promise<booksSelect | undefined> {
    const [row] = await db
      .update(books)
      .set(values)
      .where(eq(books.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<booksSelect | undefined> {
    const [row] = await db.delete(books).where(eq(books.id, id)).returning();
    if (row) await removeCachedImage("bookCover", id);
    return row;
  },

  async upsertById(
    values: booksInsert & { id: number },
  ): Promise<booksSelect | undefined> {
    const [row] = await db
      .insert(books)
      .values(values)
      .onConflictDoUpdate({
        target: books.id,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },

  async incrementPgDownloadCount(
    id: number,
  ): Promise<booksSelect | undefined> {
    const [row] = await db
      .update(books)
      .set({ pgDownloadCount: sql`${books.pgDownloadCount} + 1` })
      .where(eq(books.id, id))
      .returning();
    return row;
  },

  async getByPgId(pgId: number): Promise<booksSelect | undefined> {
    const [row] = await db
      .select()
      .from(books)
      .where(eq(books.pgId, pgId))
      .limit(1);
    return row;
  },

  async list(): Promise<booksSelect[]> {
    return db.select().from(books);
  },

  async upsertByPgId(values: booksInsert): Promise<booksSelect | undefined> {
    const [row] = await db
      .insert(books)
      .values(values)
      .onConflictDoUpdate({
        target: books.pgId,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },
};
