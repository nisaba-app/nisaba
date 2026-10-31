import {
  integer,
  pgTable,
  varchar,
  timestamp,
  text,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users, books } from "./index";
import { TITLE_MAX_LENGTH } from "../config";

export const discussions = pgTable("discussions", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  title: varchar({ length: TITLE_MAX_LENGTH }).notNull(),
  bookId: integer("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export const comments = pgTable("comments", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  discussionId: integer("discussion_id")
    .notNull()
    .references(() => discussions.id, { onDelete: "cascade" }),
  parentId: integer("parent_id").references((): AnyPgColumn => comments.id, {
    onDelete: "set null",
  }),
  content: text().notNull(),
  status: text("status").notNull().default("visible"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type DiscussionRow = typeof discussions.$inferSelect;
export type CreateDiscussionRow = typeof discussions.$inferInsert;
export type UpdateDiscussionRow = Partial<Omit<CreateDiscussionRow, "id">>;

export type CommentRow = typeof comments.$inferSelect;
export type CreateCommentRow = typeof comments.$inferInsert;
export type UpdateCommentRow = Partial<Omit<CreateCommentRow, "id">>;

export type CreateDiscussionWithComment = CreateDiscussionRow & {
  comment: Pick<CreateCommentRow, "userId" | "content" | "parentId">;
};
