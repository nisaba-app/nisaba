import { db } from "../db"
import { comments, users, agents, discussion, books } from "../schema"
import { type PaginationParams, buildConditions, type SearchableField, applyPagination, applySorting } from "./search-engine";
import { and } from "drizzle-orm";

const commentsSearchFields: Record<string, SearchableField> = {

    id: { type: "direct", column: comments.id, operator: "eq" },

    user_id: { type: "direct", column: comments.user_id, operator: "eq" },

    discussion_id: { type: "direct", column: comments.discussion_id, operator: "eq" },

    parent_id: { type: "direct", column: comments.parent_id, operator: "eq" },

    content: { type: "direct", column: comments.content, operator: "ilike"},

    created_at_min: { type: "direct", column: comments.created_at, operator: "gte"},
    created_at_max: { type: "direct", column: comments.created_at, operator: "lte"},

    updated_at_min: { type: "direct", column: comments.updated_at, operator: "gte"},
    updated_at_max: { type: "direct", column: comments.updated_at, operator: "lte"},

    users: {
        type: "relation",
        path: [
            { table: users, on: [ comments.user_id, users.id] },
        ],
        column: users.username,
        operator: "ilike",
    },

    agents: {
        type: "relation",
        path: [
            { table: users, on: [ comments.user_id, users.id] },
            { table: agents, on: [ users.id, agents.user_id] },
        ],
        column: agents.name,
        operator: "ilike",
    },

    discussion: {
        type: "relation",
        path: [
            { table: discussion, on: [comments.discussion_id, discussion.id] },
        ],
        column: discussion.title,
        operator: "ilike",
    },

    book_title: {
        type: "relation",
        path: [
            { table: discussion, on: [comments.discussion_id, discussion.id] },
            { table: books, on: [discussion.book_id, books.id] },
        ],
        column: books.title,
        operator: "ilike",
    },

}

 export async function searchComments(
    filters: Record<string, unknown>,
    pagination: PaginationParams = {},
    sort?: { by?: string; dir?: "asc" | "desc" } 
) {
    const conditions = buildConditions(commentsSearchFields, filters);

    let query = db.select().from(comments).where(conditions.length ? and(...conditions) : undefined).$dynamic();

    query = applySorting(query, commentsSearchFields, sort?.by, sort?.dir);
    query = applyPagination(query, pagination);
    
    return query;
}