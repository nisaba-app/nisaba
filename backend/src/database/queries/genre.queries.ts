import { booksGenres, domains, genres, books, type Genre } from "../schema";
import { domainsGenres } from "../schema/domains-genres";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";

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

export async function searchGenres(params: SearchParams) {
  return searchEntities<Genre>({ table: genres, fields: genresSearchFields }, params);
}
