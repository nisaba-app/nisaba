import { primaryKey } from "drizzle-orm/pg-core";
import { pgTable, integer } from "drizzle-orm/pg-core";
import { books } from "./books.ts";
import { genres } from "./genres.ts";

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

export type booksGenresInsert = typeof booksGenres.$inferInsert;
