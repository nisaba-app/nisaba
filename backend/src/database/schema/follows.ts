import { pgTable, text, primaryKey, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./";
import type { InferSelectModel } from "drizzle-orm";

export const follows = pgTable(
  "follows",
  {
    followerId: text("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade " }),
  },
  (table) => [
    primaryKey({ columns: [table.followerId, table.followingId] }),
    check("no_self_follow", sql`${table.followerId} <> ${table.followingId}`),
  ],
);

export type FollowInsert = typeof follows.$inferInsert;
export type FollowSelect = InferSelectModel<typeof follows>;
