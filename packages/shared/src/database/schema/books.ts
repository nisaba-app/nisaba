import {
  integer,
  pgTable,
  varchar,
  text,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { sql, type InferSelectModel } from "drizzle-orm";
import { domains } from "./domains";

export const books = pgTable(
  "books",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    pgId: integer("pg_id").unique(),
    title: text().notNull(),
    alternativeTitles: text("alternative_titles").array(),
    description: text(),
    langCode: varchar("lang_code", { length: 12 }).notNull(),
    domainId: integer("domain_id").references(() => domains.id),
    issuedDate: date("issued_date"),
    viewCount: integer("view_count").notNull().default(0),
    downloadCount: integer("download_count").notNull().default(0),
    pgDownloadCount: integer("pg_download_count").notNull().default(0),
    smCoverImageUrl: text("sm_cover_image_url"),
    mdCoverImageUrl: text("md_cover_image_url"),
    lgCoverImageUrl: text("lg_cover_image_url"),
    licenseStatement: text("license_statement").notNull(),
    ratingTotal: integer("rating_total").notNull().default(0),
    ratingCount: integer("rating_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index().on(table.langCode),
    index("books_title_trgm_idx").using(
      "gin",
      sql`${table.title} gin_trgm_ops`,
    ),
  ],
);

export type booksInsert = typeof books.$inferInsert;
export type booksSelect = typeof books.$inferSelect;
export type Book = InferSelectModel<typeof books>;
