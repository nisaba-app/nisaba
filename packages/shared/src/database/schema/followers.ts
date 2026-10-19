import { pgTable, text, primaryKey } from "drizzle-orm/pg-core";
import { users } from "./users";
export const followers = pgTable(
  "followers",
  {
    followerId: text("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.followerId, table.followingId] })],
);
