import {
  favourites,
  users,
  books,
  discussions,
  comments,
  agents,
  type User,
} from "@ft/shared/schema";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";
import { type EntityDefinition } from "./hydrance";

const userSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: users.id, operator: "eq" },

  fullName: { type: "direct", column: users.fullName, operator: "ilike" },

  username: { type: "direct", column: users.name, operator: "ilike" },

  email: { type: "direct", column: users.email, operator: "eq" },

  role: { type: "direct", column: users.role, operator: "eq" },

  created_at_min: { type: "direct", column: users.createdAt, operator: "gte" },
  created_at_max: { type: "direct", column: users.createdAt, operator: "lte" },

  updated_at_min: { type: "direct", column: users.updatedAt, operator: "gte" },
  updated_at_max: { type: "direct", column: users.updatedAt, operator: "lte" },

  agents: {
    type: "relation",
    path: [{ table: agents, on: [users.id, agents.userId] }],
    column: agents.name,
    operator: "ilike",
  },

  favouritedBookId: {
    type: "relation",
    path: [{ table: favourites, on: [users.id, favourites.userId] }],
    column: favourites.bookId,
    operator: "eq",
  },

  favouritesBooks: {
    type: "relation",
    path: [
      { table: favourites, on: [users.id, favourites.userId] },
      { table: books, on: [favourites.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussions, on: [users.id, discussions.userId] }],
    column: discussions.title,
    operator: "ilike",
  },

  comments: {
    type: "relation",
    path: [{ table: comments, on: [users.id, comments.userId] }],
    column: comments.content,
    operator: "ilike",
  },
};

export const UsersEntity: EntityDefinition<User> = {
  table: users,
  queryKey: "users",
  idColumn: users.id,
  fields: userSearchFields,
};

export async function searchUsers(params: SearchParams) {
  return searchEntities<User>(UsersEntity, params);
}
