import { db } from "../db";
import { booksGenres, domains, genres, books } from "../schema";
import {
  type PaginationParams,
  buildConditions,
  type SearchableField,
  getSortableColumns,
  applyPagination,
  applySorting,
} from "./search-engine";
import { and } from "drizzle-orm";

const genresSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: genres.id, operator: "eq" },

  domainId: { type: "direct", column: genres.domainId, operator: "eq" },

  name: { type: "direct", column: genres.name, operator: "ilike" },

  booksTitle: {
    type: "relation",
    path: [
      { table: booksGenres, on: [genres.id, booksGenres.genreId] },
      { table: books, on: [booksGenres.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },

  domains: {
    type: "relation",
    path: [{ table: domains, on: [genres.domainId, domains.id] }],
    column: domains.name,
    operator: "ilike",
  },
};

export async function searchGenres(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(genresSearchFields, filters);
  const genreSortableFields = getSortableColumns(genresSearchFields);

  let query = db.select().from(genres).where(conditions.length ? and(...conditions) : undefined).$dynamic();

  query = applySorting(query, genreSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
