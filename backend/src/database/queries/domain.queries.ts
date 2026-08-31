import {
  domains,
  genres,
  books,
  domainsGenres,
  type domainsSelect,
} from "../schema";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";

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

export async function searchDomains(params: SearchParams) {
  return searchEntities<domainsSelect>(
    { table: domains, fields: domainSearchFields },
    params,
  );
}
