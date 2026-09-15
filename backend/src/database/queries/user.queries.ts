import {
  favourites,
  users,
  books,
  discussions,
  comments,
  agents,
  usersAgents,
  follows,
} from "../schema";
import type { User } from "../schema/users";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";
import { alias } from "drizzle-orm/pg-core";
import { type EntityDefinition } from "./hydrance";

const followedUser = alias(users, "followed_users");
const followerUser = alias(users, "follower_users");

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

  followedAgent: {
    type: "relation",
    path:[
      { table: usersAgents, on: [users.id, usersAgents.userId] },
      { table: agents, on : [usersAgents.agentId, agents.id] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  following: {
    type: "relation",
    path: [
      { table: follows, on: [users.id, follows.followerId] },
      { table: followedUser, on: [follows.followingId, followedUser.id] },
    ],
    column: followedUser.name,
    operator: "ilike",
  },

  follower: {
    type: "relation",
    path: [
      { table: follows, on: [users.id, follows.followingId] },
      { table: followerUser, on: [follows.followerId, followerUser.id] },
    ],
    column: followerUser.name,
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
