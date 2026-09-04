import { domains, genres, books, domainsGenres } from "../schema";
import type { Domain } from "../schema/domains";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";
import { type EntityDefinition } from "./hydrance";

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

export const DomainsEntity: EntityDefinition<Domain> = {
  table: domains,
  queryKey: "domains",
  idColumn: domains.id,
  fields: domainSearchFields,
};

export async function searchDomains(params: SearchParams) {
  return searchEntities<Domain>(DomainsEntity, params);
}
