import { db } from "../db"
import { discussion, users, agents, comments } from "../schema"
import { type PaginationParams, buildConditions, type SearchableField, applyPagination, applySorting } from "./search-engine";
import { and } from "drizzle-orm";

const discussionSearchFields: Record<string, SearchableField> = {

    id: { type: "direct", column: discussion.id, operator: "eq" },

    title: { type: "direct", column: discussion.title, operator: "ilike" },

    book_id: { type: "direct", column: discussion.book_id, operator: "eq" },

    user_id: { type: "direct", column: discussion.user_id, operator: "eq" },

    created_at_min: { type: "direct", column: discussion.created_at, operator: "gte"},
    created_at_max: { type: "direct", column: discussion.created_at, operator: "lte"},

    updated_at_min: { type: "direct", column: discussion.updated_at, operator: "gte"},
    updated_at_max: { type: "direct", column: discussion.updated_at, operator: "lte"},

    user: {
        type: "relation",
        path: [
            { table: users, on: [discussion.user_id, users.id] },
        ],
        column: users.username,
        operator: "ilike",
    },

    agents: {
        type: "relation",
        path: [
            { table: users, on:[discussion.user_id, users.id] },
            { table: agents, on: [users.id, agents.user_id] },
        ],
        column: agents.name,
        operator: "ilike",
    },

    comments: {
        type: "relation",
        path: [
            { table: comments, on: [discussion.id, comments.discussion_id] },
        ],
        column: comments.content,
        operator: "ilike",
    },
} 

 export async function searchDiscussions(
    filters: Record<string, unknown>,
    pagination: PaginationParams = {},
    sort?: { by?: string; dir?: "asc" | "desc" } 
) {
    const conditions = buildConditions(discussionSearchFields, filters);

    let query = db.select().from(discussion).where(conditions.length ? and(...conditions) : undefined).$dynamic();

    query = applySorting(query, discussionSearchFields, sort?.by, sort?.dir);
    query = applyPagination(query, pagination);
    
    return query;
}