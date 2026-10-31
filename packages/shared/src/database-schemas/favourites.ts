import { primaryKey, integer, pgTable, text } from "drizzle-orm/pg-core";
import { users, books } from "./index";

export const favourites = pgTable(
  "favourites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.bookId] })],
);

export type FavouritesRow = typeof favourites.$inferSelect;
