import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import type { InferSelectModel } from "drizzle-orm";

export const twoFactors = pgTable("two_factors", {
  id: text("id").primaryKey(),
  secret: text("secret").notNull(),
  backupCodes: text("backup_codes").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  verified: boolean("verified").default(false),
  failedVerificationCount: integer("failed_verification_count").default(0),
  lockedUntil: timestamp("locked_until", {
    precision: 6,
    withTimezone: true,
  }),
});

export type twoFactorInsert = typeof twoFactors.$inferInsert;
export type twoFactorSelect = typeof twoFactors.$inferSelect;
export type TwoFactor = InferSelectModel<typeof twoFactors>;
