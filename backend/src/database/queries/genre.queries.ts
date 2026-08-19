import { db } from "../db"
import { booksGenres, domains, genres, books } from "../schema"
import { type SearchableField, buildConditions} from "./search-engine"
import { and } from "drizzle-orm"

const genresSearchFields: Record<string, SearchableField> = {

    id: { type: "direct", column: genres.id, operator: "eq" },

    domain_id: { type: "direct", column: genres.domain_id, operator: "eq" },

    name: { type: "direct", column: genres.name, operator: "ilike" },

    book_name: {
        type: "relation",
        path: [
            { table: booksGenres, on: [ genres.id, booksGenres.genre_id] },
            { table: books, on: [ booksGenres.book_id, books.id] },
        ],
        column: books.title,
        operator: "ilike",
    },

    domains: {
        type: "relation",
        path: [
            { table: domains, on: [ genres.domain_id, domains.id ] },
        ],
        column: domains.name,
        operator: "ilike",
    },
}

 export async function searchGenres(filters: Record<string, unknown>) {
    const conditions = buildConditions(genresSearchFields, filters);
    
    return db.select().from(genres).where(conditions.length ? and(...conditions) : undefined);
 }