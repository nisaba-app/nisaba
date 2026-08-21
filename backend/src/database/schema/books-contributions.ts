import { primaryKey } from "drizzle-orm/pg-core";
import { integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { agents } from "./agents.ts";
import { books } from "./books.ts";

export const booksContributions = pgTable(
  "books_contributions",
  {
    agentId: integer("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    role: varchar({ length: 255 }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.bookId, table.agentId, table.role] }),
  ],
);

export type booksContributionsInsert = typeof booksContributions.$inferInsert;
