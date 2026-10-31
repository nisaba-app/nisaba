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
import { domains } from "./domains-genres";
import { LANG_CODE_MAX_LENGTH } from "../config";

export const books = pgTable(
  "books",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    pgId: integer("pg_id").unique(),
    title: text().notNull(),
    alternativeTitles: text("alternative_titles").array(),
    description: text(),
    langCode: varchar("lang_code", { length: LANG_CODE_MAX_LENGTH }).notNull(),
    domainId: integer("domain_id").references(() => domains.id),
    issuedDate: date("issued_date"),
    viewCount: integer("view_count").notNull().default(0),
    downloadCount: integer("download_count").notNull().default(0),
    pgDownloadCount: integer("pg_download_count").notNull().default(0),
    smCoverImageUrl: text("sm_cover_image_url"),
    mdCoverImageUrl: text("md_cover_image_url"),
    lgCoverImageUrl: text("lg_cover_image_url"),
    licenseStatement: text("license_statement").notNull(),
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

export type BookRow = typeof books.$inferSelect;
export type CreateBookRow = typeof books.$inferInsert;
export type UpdateBookRow = Partial<Omit<CreateBookRow, "id">>;
