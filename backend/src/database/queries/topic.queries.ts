import { db } from "../db";
import { topics, books, booksTopics } from "../schema";
import {
  type PaginationParams,
  buildConditions,
  getSortableColumns,
  type SearchableField,
  applyPagination,
  applySorting,
} from "./search-engine";
import { and, count } from "drizzle-orm";

const topicSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: topics.id, operator: "eq" },

  name: { type: "direct", column: topics.name, operator: "ilike" },

  parent_id: { type: "direct", column: topics.parentId, operator: "eq" },

  booksTitle: {
    type: "relation",
    path: [
      { table: booksTopics, on: [topics.id, booksTopics.topicId] },
      { table: books, on: [booksTopics.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
};

export async function searchTopics(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(topicSearchFields, filters);
  const topicSortableFields = getSortableColumns(topicSearchFields);

  let query = db
    .select()
    .from(topics)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, topicSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
