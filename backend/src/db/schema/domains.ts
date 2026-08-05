import { pgTable, integer, text} from "drizzle-orm/pg-core";

export const domains = pgTable("domains", {
    domain_id: integer().primaryKey().generatedByDefaultAsIdentity().notNull(),
    name: text().notNull().unique(),
});

export type domainsInsert = typeof domains.$inferInsert;