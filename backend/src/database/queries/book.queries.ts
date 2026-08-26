import { db } from "../db";
import {
  books,
  booksContributions,
  agents,
  booksTopics,
  topics,
  domains,
  genres,
  formats,
  discussions,
  comments,
  booksGenres,
} from "../schema";
import {
  type PaginationParams,
  buildConditions,
  getSortableColumns,
  type SearchableField,
  applyPagination,
  applySorting,
} from "./search-engine";
import { and, count } from "drizzle-orm";

const bookSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: books.id, operator: "eq" },
  pgId: { type: "direct", column: books.pgId, operator: "eq" },

  title: { type: "direct", column: books.title, operator: "ilike" },

  alternativeTitles: {
    type: "direct",
    column: books.alternativeTitles,
    operator: "arrayContains",
  },

  langCode: { type: "direct", column: books.langCode, operator: "eq" },

  domainId: { type: "direct", column: books.domainId, operator: "eq" },

  issuedDate: { type: "direct", column: books.issuedDate, operator: "eq" },

  issuedDateBefore: {
    type: "direct",
    column: books.issuedDate,
    operator: "lte",
  },
  issuedDateAfter: {
    type: "direct",
    column: books.issuedDate,
    operator: "gte",
  },

  viewCountMin: { type: "direct", column: books.viewCount, operator: "gte" },
  viewCountMax: { type: "direct", column: books.viewCount, operator: "lte" },

  downloadCount: {
    type: "direct",
    column: books.downloadCount,
    operator: "eq",
  },

  pgDownloadCount: {
    type: "direct",
    column: books.pgDownloadCount,
    operator: "eq",
  },

  pgDownloadCountMin: {
    type: "direct",
    column: books.pgDownloadCount,
    operator: "gte",
  },
  pgDownloadCountMax: {
    type: "direct",
    column: books.pgDownloadCount,
    operator: "lte",
  },

  licenseStatement: {
    type: "direct",
    column: books.licenseStatement,
    operator: "eq",
  },

  createdAt: { type: "direct", column: books.createdAt, operator: "eq" },

  updatedAt: { type: "direct", column: books.updatedAt, operator: "eq" },

  createdAtMin: { type: "direct", column: books.createdAt, operator: "gte" },
  createdAtMax: { type: "direct", column: books.createdAt, operator: "lte" },

  updatedAtMin: { type: "direct", column: books.updatedAt, operator: "gte" },
  updatedAtMax: { type: "direct", column: books.updatedAt, operator: "lte" },

  topics: {
    type: "relation",
    path: [
      { table: booksTopics, on: [books.id, booksTopics.bookId] },
      { table: topics, on: [booksTopics.topicId, topics.id] },
    ],
    column: topics.name,
    operator: "ilike",
  },

  domains: {
    type: "relation",
    path: [{ table: domains, on: [books.domainId, domains.id] }],
    column: domains.name,
    operator: "ilike",
  },

  genres: {
    type: "relation",
    path: [
      { table: booksGenres, on: [books.id, booksGenres.bookId] },
      { table: genres, on: [booksGenres.genreId, genres.id] },
    ],
    column: genres.name,
    operator: "ilike",
  },

  formats: {
    type: "relation",
    path: [{ table: formats, on: [books.id, formats.bookId] }],
    column: formats.mimeType,
    operator: "eq",
  },

  agents: {
    type: "relation",
    path: [
      { table: booksContributions, on: [books.id, booksContributions.bookId] },
      { table: agents, on: [booksContributions.agentId, agents.id] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussions, on: [books.id, discussions.bookId] }],
    column: discussions.title,
    operator: "ilike",
  },

  comments: {
    type: "relation",
    path: [
      { table: discussions, on: [books.id, discussions.bookId] },
      { table: comments, on: [discussions.id, comments.discussionId] },
    ],
    column: comments.content,
    operator: "ilike",
  },
};

export async function searchBooks(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: string },
) {
  const conditions = buildConditions(bookSearchFields, filters);
  const bookSortableFields = getSortableColumns(bookSearchFields);

  const [{ count: totalCount }] = await db
    .select({ count: count() })
    .from(books)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  let query = db
    .select()
    .from(books)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  //const count = (await query).length
  console.log("Count: ", totalCount);
  query = applySorting(query, bookSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return { result: query, totalCount };
}
