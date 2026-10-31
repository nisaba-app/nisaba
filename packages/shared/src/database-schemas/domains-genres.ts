import {
  primaryKey,
  integer,
  text,
  varchar,
  pgTable,
} from "drizzle-orm/pg-core";
import { NAME_MAX_LENGTH } from "../config";
import { books } from "./books";

export const domains = pgTable("domains", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: text().notNull().unique(),
});

export const genres = pgTable("genres", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: varchar({ length: NAME_MAX_LENGTH }).notNull().unique(),
});

export const domainsGenres = pgTable(
  "domains_genres",
  {
    domainId: integer("domain_id")
      .notNull()
      .references(() => domains.id, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => genres.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.domainId, table.genreId] })],
);

export const booksGenres = pgTable(
  "books_genres",
  {
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => genres.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.bookId, table.genreId] })],
);

export type DomainRow = typeof domains.$inferSelect;
export type CreateDomainRow = typeof domains.$inferInsert;
export type UpdateDomainRow = Partial<Omit<CreateDomainRow, "id">>;

export type GenreRow = typeof genres.$inferSelect;
export type CreateGenreRow = typeof genres.$inferInsert;
export type UpdateGenreRow = Partial<Omit<CreateGenreRow, "id">>;

export type DomainsGenresRow = typeof domainsGenres.$inferSelect;
export type CreateDomainsGenresRow = typeof domainsGenres.$inferInsert;
export type UpdateDomainsGenresRow = Partial<
  Omit<CreateDomainsGenresRow, "id">
>;

export type BookGenreRow = typeof booksGenres.$inferSelect;
