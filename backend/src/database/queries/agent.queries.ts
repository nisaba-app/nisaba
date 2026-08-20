import { db } from "../db";
import {
  agents,
  booksContributions,
  books,
  booksGenres,
  genres,
  domains,
  discussion,
  comments,
  booksTopics,
  topics,
} from "../schema";
import {
  type SearchableField,
  buildConditions,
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

  pg_id: { type: "direct", column: agents.pg_id, operator: "eq" },

  user_id: { type: "direct", column: agents.user_id, operator: "eq" },

  date_start_after: {
    type: "direct",
    column: agents.birth_date,
    operator: "gte",
  },
  date_start_before: {
    type: "direct",
    column: agents.birth_date,
    operator: "lte",
  },

  date_end_before: {
    type: "direct",
    column: agents.death_date,
    operator: "lte",
  },
  date_end_after: {
    type: "direct",
    column: agents.death_date,
    operator: "gte",
  },

  created_at_min: {
    type: "direct",
    column: agents.created_at,
    operator: "gte",
  },
  created_at_max: {
    type: "direct",
    column: agents.created_at,
    operator: "lte",
  },

  updated_at_min: {
    type: "direct",
    column: agents.updated_at,
    operator: "gte",
  },
  updated_at_max: {
    type: "direct",
    column: agents.updated_at,
    operator: "lte",
  },

  books_name: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agent_id],
      },
      { table: books, on: [booksContributions.book_id, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
  genres: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agent_id],
      },
      { table: books, on: [booksContributions.book_id, books.id] },
      { table: booksGenres, on: [books.id, booksGenres.book_id] },
      { table: genres, on: [booksGenres.genre_id, genres.id] },
    ],
    column: genres.name,
    operator: "ilike",
  },

  domain: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agent_id],
      },
      { table: books, on: [booksContributions.book_id, books.id] },
      { table: domains, on: [books.domain_id, domains.id] },
    ],
    column: domains.name,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussion, on: [agents.user_id, discussion.user_id] }],
    column: discussion.title,
    operator: "ilike",
  },
  comments: {
    type: "relation",
    path: [{ table: comments, on: [agents.user_id, comments.user_id] }],
    column: comments.content,
    operator: "ilike",
  },
  topic: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agent_id],
      },
      { table: books, on: [booksContributions.book_id, books.id] },
      { table: booksTopics, on: [books.id, booksTopics.book_id] },
      { table: topics, on: [booksTopics.topic_id, topics.id] },
    ],
    column: topics.name,
    operator: "ilike",
  },
};

export async function searchAgents(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(agentSearchFields, filters);

  let query = db
    .select()
    .from(agents)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, agentSearchFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
