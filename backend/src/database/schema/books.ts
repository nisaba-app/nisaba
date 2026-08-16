import {
  integer,
  pgTable,
  varchar,
  text,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { domains } from "./domains.ts";

export const books = pgTable(
  "books",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    pg_id: integer().unique(),
    title: text().notNull(),
    alternative_titles: text().array(),
    description: text(),
    lang_code: varchar({ length: 12 }).notNull(),
    domain_id: integer().references(() => domains.id),
    issued_date: date(),
    view_count: integer().notNull().default(0),
    download_count: integer().notNull().default(0),
    pg_download_count: integer().notNull().default(0),
    sm_cover_image_url: text(),
    md_cover_image_url: text(),
    lg_cover_image_url: text(),
    license_statement: text().notNull(),
    created_at: timestamp({ withTimezone: true })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updated_at: timestamp({ withTimezone: true }),
  },
  (table) => [index().on(table.lang_code)],
);

export type booksInsert = typeof books.$inferInsert;
