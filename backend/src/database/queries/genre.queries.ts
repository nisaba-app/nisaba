import { booksGenres, domains, genres, books, type Genre } from "../schema";
import { domainsGenres } from "../schema/domains-genres";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";
import { type EntityDefinition } from "./hydrance";

const genresSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: genres.id, operator: "eq" },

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

  domainsGenres: {
    type: "relation",
    path: [
      { table: domainsGenres, on: [genres.id, domainsGenres.genreId] },
      { table: domains, on: [domainsGenres.domainId, domains.id] },
    ],
    column: domains.name,
    operator: "ilike",
  },
};

export const GenresEntity: EntityDefinition<Genre> = {
  table: genres,
  queryKey: "genres",
  idColumn: genres.id,
  fields: genresSearchFields,
};

export async function searchGenres(params: SearchParams) {
  return searchEntities<Genre>(GenresEntity, params);
}
