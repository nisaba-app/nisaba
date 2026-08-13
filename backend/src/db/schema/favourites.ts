import { primaryKey } from "drizzle-orm/pg-core";
import { integer, pgTable, text } from "drizzle-orm/pg-core";
import { users } from "./users.ts";
import { books } from "./books.ts";

export const favourites = pgTable(
  "favourites",
  {
    user_id: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    book_id: integer()
      .notNull()
      .references(() => books.book_id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.user_id, table.book_id] })],
);

export type favouritesInsert = typeof favourites.$inferInsert;
