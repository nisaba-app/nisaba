import { db } from "../db";
import { discussions, users, agents, comments } from "../schema";
import {
  type PaginationParams,
  buildConditions,
  getSortableColumns,
  type SearchableField,
  applyPagination,
  applySorting,
} from "./search-engine";
import { and } from "drizzle-orm";

const discussionSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: discussions.id, operator: "eq" },

  title: { type: "direct", column: discussions.title, operator: "ilike" },

  bookId: { type: "direct", column: discussions.bookId, operator: "eq" },

  userId: { type: "direct", column: discussions.userId, operator: "eq" },

  createdAtMin: {
    type: "direct",
    column: discussions.createdAt,
    operator: "gte",
  },
  createdAtMax: {
    type: "direct",
    column: discussions.createdAt,
    operator: "lte",
  },

  updatedAtMin: {
    type: "direct",
    column: discussions.updatedAt,
    operator: "gte",
  },
  updatedAtMax: {
    type: "direct",
    column: discussions.updatedAt,
    operator: "lte",
  },

  user: {
    type: "relation",
    path: [{ table: users, on: [discussions.userId, users.id] }],
    column: users.name,
    operator: "ilike",
  },

  agents: {
    type: "relation",
    path: [
      { table: users, on: [discussions.userId, users.id] },
      { table: agents, on: [users.id, agents.userId] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  comments: {
    type: "relation",
    path: [{ table: comments, on: [discussions.id, comments.discussionId] }],
    column: comments.content,
    operator: "ilike",
  },
};

export async function searchDiscussions(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(discussionSearchFields, filters);
  const discussionSortableFields = getSortableColumns(discussionSearchFields);

  let query = db
    .select()
    .from(discussions)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, discussionSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
