import { primaryKey } from "drizzle-orm/pg-core";
import { integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { agents } from "./agents.ts";
import { books } from "./books.ts";

export const booksContributions = pgTable(
  "books_contributions",
  {
    agent_id: integer()
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    book_id: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    role: varchar({ length: 255 }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.book_id, table.agent_id, table.role] }),
  ],
);

export type booksContributionsInsert = typeof booksContributions.$inferInsert;
