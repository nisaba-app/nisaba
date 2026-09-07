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
//
// Nested creation:
//   - createBookWithNested(data)  → atomic insert with agents, genres, topics, formats
//   - BookNestedInput (type)   → typed payload for nested creation
// -----------------------------------------------------------------------------
import { db } from "../../database/db";

import {
  books,
  formats,
  booksContributions,
  booksGenres,
  booksTopics,
} from "../../database/schema";
import { agentsRepository } from "../agents/agents.repository";
import { genresRepository } from "../genres/genres.repository";
import { topicsRepository } from "../topics/topics.repository";
import type { booksInsert, booksSelect } from "../../database/schema";

export interface BookNestedInput {
  title: string;
  description?: string;
  langCode: string;
  pgId?: number;
  domainId?: number;
  issuedDate?: string;
  licenseStatement?: string;
  viewCount?: number;
  downloadCount?: number;
  pgDownloadCount?: number;
  mdCoverImageUrl?: string;
  smCoverImageUrl?: string;
  lgCoverImageUrl?: string;
  agents?: Array<{ name: string; role: string }>;
  genres?: string[];
  topics?: string[];
  formats?: Array<{ mimeType: string; fileUrl: string }>;
}
import { eq, sql } from "drizzle-orm";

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

  async createBookWithNested(
    data: BookNestedInput,
  ): Promise<booksSelect | undefined> {
    return await db.transaction(async (tx) => {
      const [book] = await tx
        .insert(books)
        .values({
          title: data.title,
          description: data.description ?? null,
          langCode: data.langCode,
          pgId: data.pgId ?? null,
          domainId: data.domainId ?? null,
          issuedDate: data.issuedDate ?? null,
          licenseStatement: data.licenseStatement ?? "unknown",
          viewCount: data.viewCount ?? 0,
          downloadCount: data.downloadCount ?? 0,
          pgDownloadCount: data.pgDownloadCount ?? 0,
          mdCoverImageUrl: data.mdCoverImageUrl ?? null,
          smCoverImageUrl: data.smCoverImageUrl ?? null,
          lgCoverImageUrl: data.lgCoverImageUrl ?? null,
        })
        .returning();

      if (!book) return undefined;

      for (const a of data.agents ?? []) {
        const agent = await agentsRepository.findOrCreateByName(a.name, tx);
        await tx.insert(booksContributions).values({
          bookId: book.id,
          agentId: agent.id,
          role: a.role,
        });
      }

      if (data.domainId && data.genres) {
        for (const g of data.genres) {
          const genre = await genresRepository.findOrCreateByName(
            g,
            data.domainId,
            tx,
          );
          await tx
            .insert(booksGenres)
            .values({ bookId: book.id, genreId: genre.id });
        }
      }

      for (const t of data.topics ?? []) {
        const topic = await topicsRepository.findOrCreateByName(t, tx);
        await tx
          .insert(booksTopics)
          .values({ bookId: book.id, topicId: topic.id });
      }

      for (const f of data.formats ?? []) {
        await tx.insert(formats).values({
          bookId: book.id,
          mimeType: f.mimeType,
          fileUrl: f.fileUrl,
        });
      }

      return book;
    });
  },
};
