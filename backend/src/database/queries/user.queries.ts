import { db } from "../db";
import {
  favourites,
  users,
  books,
  discussions,
  comments,
  agents,
} from "../schema";
import {
  type PaginationParams,
  buildConditions,
  type SearchableField,
  getSortableColumns,
  applyPagination,
  applySorting,
} from "./search-engine";
import { and } from "drizzle-orm";

const userSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: users.id, operator: "eq" },

  fullName: { type: "direct", column: users.fullName, operator: "ilike" },

  username: { type: "direct", column: users.name, operator: "ilike" },

  email: { type: "direct", column: users.email, operator: "eq" },

  role: { type: "direct", column: users.role, operator: "eq" },

  created_at_min: { type: "direct", column: users.createdAt, operator: "gte" },
  created_at_max: { type: "direct", column: users.createdAt, operator: "lte" },

  updated_at_min: { type: "direct", column: users.updatedAt, operator: "gte" },
  updated_at_max: { type: "direct", column: users.updatedAt, operator: "lte" },

  agents: {
    type: "relation",
    path: [{ table: agents, on: [users.id, agents.userId] }],
    column: agents.name,
    operator: "ilike",
  },

  favouritesBooks: {
    type: "relation",
    path: [
      { table: favourites, on: [users.id, favourites.userId] },
      { table: books, on: [favourites.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussions, on: [users.id, discussions.userId] }],
    column: discussions.title,
    operator: "ilike",
  },

  comments: {
    type: "relation",
    path: [{ table: comments, on: [users.id, comments.userId] }],
    column: comments.content,
    operator: "ilike",
  },
};

export async function searchUsers(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(userSearchFields, filters);
  const userSortableFields = getSortableColumns(userSearchFields);

  let query = db
    .select()
    .from(users)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, userSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
