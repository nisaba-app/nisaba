import { db } from "../db";
import { domains, genres, books, domainsGenres } from "../schema";
import {
  type PaginationParams,
  buildConditions,
  type SearchableField,
  applyPagination,
  applySorting,
  getSortableColumns,
} from "./search-engine";
import { and } from "drizzle-orm";

const domainSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: domains.id, operator: "eq" },

  name: { type: "direct", column: domains.name, operator: "ilike" },

  booksDomains: {
    type: "relation",
    path: [{ table: books, on: [domains.id, books.domainId] }],
    column: books.title,
    operator: "ilike",
  },

  genres: {
    type: "relation",
    path: [
      { table: domainsGenres, on: [domains.id, domainsGenres.domainId] },
      { table: genres, on: [domainsGenres.genreId, genres.id] },
    ],
    column: genres.name,
    operator: "ilike",
  },
};

export async function searchDomains(
  filters: Record<string, unknown>,
  pagination: PaginationParams = {},
  sort?: { by?: string; dir?: "asc" | "desc" },
) {
  const conditions = buildConditions(domainSearchFields, filters);
  const domainSortableFields = getSortableColumns(domainSearchFields);

  let query = db
    .select()
    .from(domains)
    .where(conditions.length ? and(...conditions) : undefined)
    .$dynamic();

  query = applySorting(query, domainSortableFields, sort?.by, sort?.dir);
  query = applyPagination(query, pagination);

  return query;
}
