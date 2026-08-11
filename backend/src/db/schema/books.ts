import {
  integer,
  pgTable,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { domains } from "./domains.ts";
// import { createInsertSchema } from "drizzle-zod";
// import type z from "zod";
//import type { InsertAgentSchema } from "./agents.ts";

export const books = pgTable("books", {
  book_id: integer().primaryKey().generatedAlwaysAsIdentity(),
  pg_id: integer().unique(),
  title: text().notNull(),
  alternative_titles: text().array(),
  description: text(),
  lang_code: varchar({ length: 12 }).notNull(),
  domain_id: integer().references(() => domains.domain_id, {
    onDelete: "cascade",
  }),
  issued_date: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  view_count: integer(),
  download_count: integer(),
  sm_cover_img_url: text(),
  ls_cover_img_url: text(),
  license_statement: text().notNull(),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

//export const insertBookSchema = createInsertSchema(books).pick({
//  title: true,
//  description: true,
//});

//export type InsertBookSchema = z.infer<typeof insertBookSchema>;

export type booksInsert = typeof books.$inferInsert;
