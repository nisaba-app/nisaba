import { db } from "../db"
import { topics, books, booksTopics, } from "../schema"
import { type PaginationParams, buildConditions, type SearchableField, applyPagination, applySorting } from "./search-engine";
import { and } from "drizzle-orm"

const topicSearchFields: Record <string, SearchableField> = {

    id: { type: "direct", column: topics.id, operator: "eq" },
    
    name: { type: "direct", column: topics.name, operator: "ilike" },
    
    parent_id: { type: "direct", column: topics.parent_id, operator: "eq" },

    books_name: {
        type: "relation",
        path: [
            { table: booksTopics, on: [topics.id, booksTopics.topic_id] },
            { table: books, on: [booksTopics.book_id, books.id] },
        ],
        column: books.title,
        operator: "ilike",
    },
}

 export async function searchTopics(
    filters: Record<string, unknown>,
    pagination: PaginationParams = {},
    sort?: { by?: string; dir?: "asc" | "desc" } 
) {
    const conditions = buildConditions(topicSearchFields, filters);

    let query = db.select().from(topics).where(conditions.length ? and(...conditions) : undefined).$dynamic();

    query = applySorting(query, topicSearchFields, sort?.by, sort?.dir);
    query = applyPagination(query, pagination);
    
    return query;
}