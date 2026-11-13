import { pgTable, integer, text, check } from "drizzle-orm/pg-core";
import { users, books } from "./index";

export const ratings = pgTable("ratings", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  bookId: integer("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
});

export type RatingsInsert = typeof ratings.$inferInsert;
export type RatingsSelect = typeof ratings.$inferSelect;
