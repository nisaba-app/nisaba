// -----------------------------------------------------------------------------
// Books Gutenberg Seed Service
// File: books-gutenber-seed.service.ts
// Module: books/import/service
//
// Purpose:
//   Validates and upserts Project Gutenberg seed books into the database
//   in a single transactional flow. Handles nested entities (agents,
//   formats, genres, topics, contributions) without over-engineering.
//
// Notes:
//   - Pure validation, no hidden state mutation.
//   - Each book is processed inside a db.transaction so partial
//     writes never leak.
//   - Related records are rebuilt cleanly (delete then insert) to
//     keep the data flow simple.
// -----------------------------------------------------------------------------

import { and, eq, isNull, type SQL, type InferInsertModel } from "drizzle-orm";
import pLimit from "p-limit";
import { db } from "@/database/db";
import type { PgTable, PgTransaction, AnyPgColumn } from "drizzle-orm/pg-core";
import {
  books,
  agents,
  domains,
  domainsGenres,
  genres,
  topics,
  formats,
  booksContributions,
  booksGenres,
  booksTopics,
} from "@/database/schema";
import type {
  Book,
  BookAgent,
  BookFormat,
  BookTopic,
  UpsertResult,
} from "../dto/books.types";

function validateBook(book: Book): string | null {
  if (!book.title?.trim()) return "title is required";
  if (!Number.isInteger(book.pg_id) || book.pg_id <= 0)
    return "pg_id must be a positive integer";
  if (!book.lang_code?.trim()) return "lang_code is required";
  if (!book.taxonomy?.domain?.trim()) return "taxonomy.domain is required";
  return null;
}

async function getOrCreateDomain(tx: any, name: string): Promise<number> {
  const [row] = await tx.select().from(domains).where(eq(domains.name, name));
  if (row) return row.id;
  const [created] = await tx
    .insert(domains)
    .values({ name })
    .returning({ id: domains.id });
  return created.id;
}

async function getOrCreateAgent(tx: any, agent: BookAgent): Promise<number> {
  const [row] = await tx
    .select()
    .from(agents)
    .where(eq(agents.pgId, agent.pg_id));
  if (row) {
    await tx
      .update(agents)
      .set({
        name: agent.name,
        aliases: agent.aliases ?? [],
        externalUrls: agent.external_urls ?? [],
        birthDate: agent.birth_date,
        deathDate: agent.death_date,
      })
      .where(eq(agents.id, row.id));
    return row.id;
  }
  const [created] = await tx
    .insert(agents)
    .values({
      name: agent.name,
      aliases: agent.aliases ?? [],
      externalUrls: agent.external_urls ?? [],
      birthDate: agent.birth_date,
      deathDate: agent.death_date,
      pgId: agent.pg_id,
    })
    .returning({ id: agents.id });
  return created.id;
}

async function getOrCreateGenre(tx: any, name: string): Promise<number> {
  const [row] = await tx.select().from(genres).where(eq(genres.name, name));
  if (row) return row.id;
  const [created] = await tx
    .insert(genres)
    .values({ name })
    .returning({ id: genres.id });
  return created.id;
}

async function getOrCreateTopic(
  tx: any,
  heading: string,
  parentId: number | null,
): Promise<number> {
  const condition =
    parentId === null
      ? and(eq(topics.name, heading), isNull(topics.parentId))
      : and(eq(topics.name, heading), eq(topics.parentId, parentId));
  const [row] = await tx.select().from(topics).where(condition);
  if (row) return row.id;
  const [created] = await tx
    .insert(topics)
    .values({ name: heading, parentId })
    .returning({ id: topics.id });
  return created.id;
}

export async function upsertBooks(
  booksToUpsert: Book[],
): Promise<UpsertResult> {
  const failed: { pg_id: number; error: string }[] = [];
  const validBooks: Book[] = [];

  for (const book of booksToUpsert) {
    const err = validateBook(book);
    if (err) failed.push({ pg_id: book.pg_id, error: err });
    else validBooks.push(book);
  }

  let processed = 0;

  for (const book of validBooks) {
    try {
      await db.transaction(async (tx) => {
        const domainId = await getOrCreateDomain(tx, book.taxonomy.domain);

        const bookId = await (async () => {
          const [existing] = await tx
            .select()
            .from(books)
            .where(eq(books.pgId, book.pg_id));
          if (existing) {
            await tx
              .update(books)
              .set({
                title: book.title,
                alternativeTitles: book.alternative_titles,
                description: book.description,
                langCode: book.lang_code,
                domainId,
                issuedDate: book.issued_date,
                pgDownloadCount: book.pg_download_count,
                mdCoverImageUrl: book.md_cover_image_url,
                licenseStatement: book.license_statement,
              })
              .where(eq(books.id, existing.id));
            return existing.id;
          }
          const [created] = await tx
            .insert(books)
            .values({
              pgId: book.pg_id,
              title: book.title,
              alternativeTitles: book.alternative_titles,
              description: book.description,
              langCode: book.lang_code,
              domainId,
              issuedDate: book.issued_date,
              pgDownloadCount: book.pg_download_count,
              mdCoverImageUrl: book.md_cover_image_url,
              licenseStatement: book.license_statement,
            })
            .returning({ id: books.id });
          return created.id;
        })();

        await tx.delete(formats).where(eq(formats.bookId, bookId));
        await tx
          .delete(booksContributions)
          .where(eq(booksContributions.bookId, bookId));
        await tx.delete(booksGenres).where(eq(booksGenres.bookId, bookId));
        await tx.delete(booksTopics).where(eq(booksTopics.bookId, bookId));

        for (const agent of book.agents) {
          const agentId = await getOrCreateAgent(tx, agent);
          await tx
            .insert(booksContributions)
            .values({
              bookId,
              agentId,
              role: agent.role,
            })
            .onConflictDoNothing();
        }

        for (const fmt of book.formats) {
          await tx
            .insert(formats)
            .values({
              bookId,
              mimeType: fmt.mime_type,
              fileUrl: fmt.file_url,
            })
            .onConflictDoNothing();
        }

        for (const genreName of book.taxonomy.genres) {
          const genreId = await getOrCreateGenre(tx, genreName);
          await tx
            .insert(booksGenres)
            .values({ bookId, genreId })
            .onConflictDoNothing();
          await tx
            .insert(domainsGenres)
            .values({ domainId, genreId })
            .onConflictDoNothing();
        }

        for (const topic of book.taxonomy.topics) {
          const topicId = await getOrCreateTopic(tx, topic.heading, null);
          await tx
            .insert(booksTopics)
            .values({ bookId, topicId })
            .onConflictDoNothing();
          for (const sub of topic.subtopics ?? []) {
            const subId = await getOrCreateTopic(tx, sub, topicId);
            await tx
              .insert(booksTopics)
              .values({ bookId, topicId: subId })
              .onConflictDoNothing();
          }
        }
      });
      processed++;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      failed.push({ pg_id: book.pg_id, error: msg });
    }
  }

  return { processed, failed };
}
