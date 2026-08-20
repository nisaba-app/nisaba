import { db } from "../db"
import { favourites, users, books, discussion, comments, agents } from "../schema"
import { type PaginationParams, buildConditions, type SearchableField, applyPagination, applySorting } from "./search-engine";
import { and } from "drizzle-orm";

const userSearchFields: Record<string, SearchableField> = {
    id: {type: "direct", column: users.id, operator: "eq"},

    full_name: {type: "direct", column: users.full_name, operator: "ilike"},
   
    username: {type: "direct", column: users.username, operator: "ilike"},

    email: {type: "direct", column: users.email, operator: "eq"},

    role: {type: "direct", column: users.role, operator: "eq"},

    last_login_at_min: { type: "direct", column: users.last_login_at, operator: "gte"},
    last_login_at_max: { type: "direct", column: users.last_login_at, operator: "lte"},
    
    created_at_min: { type: "direct", column: users.created_at, operator: "gte"},
    created_at_max: { type: "direct", column: users.created_at, operator: "lte"},

    updated_at_min: { type: "direct", column: users.updated_at, operator: "gte"},
    updated_at_max: { type: "direct", column: users.updated_at, operator: "lte"},

    agents: {
      type: "relation",
      path: [
        { table: agents, on: [users.id, agents.user_id] },
      ],
      column: agents.name,
      operator: "ilike",
    },

    favourites_books: {
      type: "relation",
      path: [
        { table: favourites, on: [users.id, favourites.user_id] },
        { table: books, on: [favourites.book_id, books.id] },
      ],
      column: books.title,
      operator: "ilike",
    },
    
    discussions: {
      type: "relation",
      path: [
        { table: discussion, on: [users.id, discussion.user_id] },
      ],
      column: discussion.title,
      operator: "ilike",
    },
    
    comments: {
      type: "relation",
      path: [
        { table: comments, on: [users.id, comments.user_id] },
      ],
      column: comments.content,
      operator: "ilike",
    },
}

export async function searchUsers(
    filters: Record<string, unknown>,
    pagination: PaginationParams = {},
    sort?: { by?: string; dir?: "asc" | "desc" } 
) {
    const conditions = buildConditions(userSearchFields, filters);

    let query = db.select().from(users).where(conditions.length ? and(...conditions) : undefined).$dynamic();

    query = applySorting(query, userSearchFields, sort?.by, sort?.dir);
    query = applyPagination(query, pagination);
    
    return query;
}