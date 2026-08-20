import { db } from "../db"
import { domains, genres, books } from "../schema"
import { type PaginationParams, buildConditions, type SearchableField, applyPagination, applySorting } from "./search-engine";
import { and } from "drizzle-orm"


const domainSearchFields: Record <string, SearchableField> = {

    id: { type: "direct", column: domains.id, operator: "eq"},

    name: { type: "direct", column: domains.name, operator: "ilike"},

    books_domains: {
        type: "relation",
        path: [
            { table: books, on: [domains.id, books.domain_id] },
        ],
        column: books.title,
        operator: "ilike",
    },
    
    genres: {
        type: "relation",
        path: [
            { table: genres, on: [domains.id, genres.domain_id] },
        ],
        column: genres.name,
        operator: "ilike",
    },
}


 export async function searchDomains(
    filters: Record<string, unknown>,
    pagination: PaginationParams = {},
    sort?: { by?: string; dir?: "asc" | "desc" } 
) {
    const conditions = buildConditions(domainSearchFields, filters);

    let query = db.select().from(domains).where(conditions.length ? and(...conditions) : undefined).$dynamic();

    query = applySorting(query, domainSearchFields, sort?.by, sort?.dir);
    query = applyPagination(query, pagination);
    
    return query;
}