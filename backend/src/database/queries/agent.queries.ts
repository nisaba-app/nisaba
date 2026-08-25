import { db } from "../db";
import {
  agents,
  booksContributions,
  books,
  booksGenres,
  genres,
  domains,
  discussions,
  comments,
  booksTopics,
  topics,
} from "../schema";
import {
  type SearchableField,
  buildConditions,
  getSortableColumns,
  type PaginationParams,
  applySorting,
  applyPagination,
} from "./search-engine";
import { and } from "drizzle-orm";

// Actualización del mapa con el operador de cada campo.

const agentSearchFields: Record<string, SearchableField> = {
  name: { type: "direct", column: agents.name, operator: "ilike" },

  aliases: {
    type: "direct",
    column: agents.aliases,
    operator: "arrayContains",
  },

  id: { type: "direct", column: agents.id, operator: "eq" },

  pgId: { type: "direct", column: agents.pgId, operator: "eq" },

  userId: { type: "direct", column: agents.userId, operator: "eq" },

  birthDate: { type: "direct", column: agents.birthDate, operator: "eq" },

  deathDate: { type: "direct", column: agents.deathDate, operator: "eq" },

  externaUrls: { type: "direct", column: agents.externalUrls, operator: "eq" },

  createdAt: { type: "direct", column: agents.createdAt, operator: "eq" },

  updatedAt: { type: "direct", column: agents.updatedAt, operator: "eq" },

  dateStartAfter: {
    type: "direct",
    column: agents.birthDate,
    operator: "gte",
  },
  dateStartBefore: {
    type: "direct",
    column: agents.birthDate,
    operator: "lte",
  },

  dateEndBefore: {
    type: "direct",
    column: agents.deathDate,
    operator: "lte",
  },
  dateEndAfter: {
    type: "direct",
    column: agents.deathDate,
    operator: "gte",
  },

  createdAtMin: {
    type: "direct",
    column: agents.createdAt,
    operator: "gte",
  },
  createdAtMax: {
    type: "direct",
    column: agents.createdAt,
    operator: "lte",
  },

  updatedAtMin: {
    type: "direct",
    column: agents.updatedAt,
    operator: "gte",
  },
  updatedAtMax: {
    type: "direct",
    column: agents.updatedAt,
    operator: "lte",
  },

  booksTitle: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
  genres: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
      { table: booksGenres, on: [books.id, booksGenres.bookId] },
      { table: genres, on: [booksGenres.genreId, genres.id] },
    ],
    column: genres.name,
    operator: "ilike",
  },

  domain: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
      { table: domains, on: [books.domainId, domains.id] },
    ],
    column: domains.name,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussions, on: [agents.userId, discussions.userId] }],
    column: discussions.title,
    operator: "ilike",
  },
  comments: {
    type: "relation",
    path: [{ table: comments, on: [agents.userId, comments.userId] }],
    column: comments.content,
    operator: "ilike",
  },
  topic: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
      { table: booksTopics, on: [books.id, booksTopics.bookId] },
      { table: topics, on: [booksTopics.topicId, topics.id] },
    ],
    column: topics.name,
    operator: "ilike",
  },
};

export async function searchAgents(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: string },   // To do: Cambiar el tipo del parámetro de dir a "asc | desc" sin que repercuta en el resto de funciones por la corrección de Typescript.
) {
  const conditions = buildConditions(agentSearchFields, filters);
  const agentSortableFields = getSortableColumns(agentSearchFields);

  let query = db
    .select()
    .from(agents)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, agentSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
