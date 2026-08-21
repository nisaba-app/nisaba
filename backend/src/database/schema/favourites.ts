import { primaryKey, integer, pgTable, text } from "drizzle-orm/pg-core";
import { users } from "./users.ts";
import { books } from "./books.ts";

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

export type favouritesInsert = typeof favourites.$inferInsert;
