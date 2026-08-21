import { db } from "../db";
import { comments, users, agents, discussions, books } from "../schema";
import {
  type PaginationParams,
  buildConditions,
  getSortableColumns,
  type SearchableField,
  applyPagination,
  applySorting,
} from "./search-engine";
import { and } from "drizzle-orm";

const commentsSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: comments.id, operator: "eq" },

  userId: { type: "direct", column: comments.userId, operator: "eq" },

  discussionId: {
    type: "direct",
    column: comments.discussionId,
    operator: "eq",
  },

  parentId: { type: "direct", column: comments.parentId, operator: "eq" },

  content: { type: "direct", column: comments.content, operator: "ilike" },

  createdAtMin: {
    type: "direct",
    column: comments.createdAt,
    operator: "gte",
  },
  createdAtMax: {
    type: "direct",
    column: comments.createdAt,
    operator: "lte",
  },

  updatedAtMin: {
    type: "direct",
    column: comments.updatedAt,
    operator: "gte",
  },
  updatedAtMax: {
    type: "direct",
    column: comments.updatedAt,
    operator: "lte",
  },

  users: {
    type: "relation",
    path: [{ table: users, on: [comments.userId, users.id] }],
    column: users.name,
    operator: "ilike",
  },

  agents: {
    type: "relation",
    path: [
      { table: users, on: [comments.userId, users.id] },
      { table: agents, on: [users.id, agents.userId] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  discussion: {
    type: "relation",
    path: [{ table: discussions, on: [comments.discussionId, discussions.id] }],
    column: discussions.title,
    operator: "ilike",
  },

  book_title: {
    type: "relation",
    path: [
      { table: discussions, on: [comments.discussionId, discussions.id] },
      { table: books, on: [discussions.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
};

export async function searchComments(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(commentsSearchFields, filters);
  const commentSortableFields = getSortableColumns(commentsSearchFields);

  let query = db
    .select()
    .from(comments)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, commentSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
