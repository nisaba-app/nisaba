import { primaryKey } from "drizzle-orm/pg-core";
import { pgTable, integer } from "drizzle-orm/pg-core";
import { books } from "./books.ts";
import { genres } from "./genres.ts";

export const booksGenres = pgTable(
  "books_genres",
  {
    book_id: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    genre_id: integer()
      .notNull()
      .references(() => genres.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.book_id, table.genre_id] })],
);

export type booksGenresInsert = typeof booksGenres.$inferInsert;
