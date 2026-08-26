import { primaryKey } from "drizzle-orm/pg-core";
import { integer, pgTable } from "drizzle-orm/pg-core";
import { domains } from "./domains";
import { genres } from "./genres";

export const domainsGenres = pgTable(
  "domains_genres",
  {
    domainId: integer("domain_id")
      .notNull()
      .references(() => domains.id, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => genres.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.domainId, table.genreId] })],
);

export type domainsGenresInsert = typeof domainsGenres.$inferInsert;
