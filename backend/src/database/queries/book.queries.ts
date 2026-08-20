import { db } from "../db";
import { books, booksContributions, agents, booksTopics, topics, domains, genres, formats, discussion, comments, booksGenres } from "../schema";
import { type PaginationParams, buildConditions, type SearchableField, applyPagination, applySorting } from "./search-engine";
import { and } from "drizzle-orm";


const bookSearchFields: Record<string, SearchableField> = {

    id: { type: "direct", column: books.id, operator: "eq"},
    pg_id: { type: "direct", column: books.pg_id, operator: "eq"},

    title: { type: "direct", column: books.title, operator: "ilike"},
        
    alternative_titles: { type: "direct", column: books.alternative_titles, operator: "arrayContains"},
       
    lang_code: { type: "direct", column: books.lang_code, operator: "eq"},

    domain_id: { type: "direct", column: books.domain_id, operator: "eq"},

    issued_date_before: { type: "direct", column: books.issued_date, operator: "lte"},
    issued_date_after: { type: "direct", column: books.issued_date, operator: "gte"},

    view_count_min: { type: "direct", column: books.view_count, operator: "gte"},
    view_count_max: { type: "direct", column: books.view_count, operator: "lte"},

    download_count: { type: "direct", column: books.download_count, operator: "eq"},

    pg_download_count: { type: "direct", column: books.pg_download_count, operator: "eq"},
    
    pg_download_count_min: { type: "direct", column: books.pg_download_count, operator: "gte"},
    pg_download_count_max: { type: "direct", column: books.pg_download_count, operator: "lte"},

    license_statement: { type: "direct", column: books.license_statement, operator: "eq"},
    
    created_at_min: { type: "direct", column: books.created_at, operator: "gte"},
    created_at_max: { type: "direct", column: books.created_at, operator: "lte"},

    updated_at_min: { type: "direct", column: books.updated_at, operator: "gte"},
    updated_at_max: { type: "direct", column: books.updated_at, operator: "lte"},

    topics: {
        type: "relation",
        path: [
            { table: booksTopics, on: [books.id, booksTopics.book_id] },
            { table: topics, on:[booksTopics.topic_id, topics.id] },
        ],
        column: topics.name,
        operator: "ilike",
    },

    domains: {
        type: "relation",
        path: [
            { table: domains, on: [books.domain_id, domains.id] },
        ],
        column: domains.name,
        operator: "ilike",
    },

   genres: {
        type: "relation",
        path: [
            { table: booksGenres, on: [books.id, booksGenres.book_id] },
            { table: genres, on: [booksGenres.genre_id, genres.id] },
        ],
        column: genres.name,
        operator: "ilike",
    },

    formats: {
        type: "relation",
        path: [
            { table: formats, on: [books.id, formats.book_id] },
        ],
        column: formats.mime_type,
        operator: "eq",
    },

    agents: {
        type: "relation",
        path: [
            { table: booksContributions, on: [books.id, booksContributions.book_id] },
            { table: agents, on: [booksContributions.agent_id, agents.id] },
        ],
        column: agents.name,
        operator: "ilike",
    },

    discussions: {
        type: "relation",
        path: [
            { table: discussion, on: [books.id, discussion.book_id] },
        ],
        column: discussion.title,
        operator: "ilike",
    },

    comments: {
        type: "relation",
        path: [
            { table: discussion, on: [books.id, discussion.book_id] },
            { table: comments, on: [discussion.id, comments.discussion_id] },
        ],
        column: comments.content,
        operator: "ilike",
    },
}


export async function searchBooks(
    filters: Record<string, unknown>,
    pagination: PaginationParams = {},
    sort?: { by?: string; dir?: "asc" | "desc" } 
) {
    const conditions = buildConditions(bookSearchFields, filters);

    let query = db.select().from(books).where(conditions.length ? and(...conditions) : undefined).$dynamic();  //dynamic es necesario para encadenar límites dinámicamente.

    query = applySorting(query, bookSearchFields, sort?.by, sort?.dir);
    query = applyPagination(query, pagination);
    
    return query;
}

