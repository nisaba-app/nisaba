import {
  discussions,
  users,
  agents,
  comments,
  type DiscussionRow,
} from "@ft/shared";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";
import { type EntityDefinition } from "./hydrance";

const discussionSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: discussions.id, operator: "eq" },

  title: { type: "direct", column: discussions.title, operator: "ilike" },

  bookId: { type: "direct", column: discussions.bookId, operator: "eq" },

  userId: { type: "direct", column: discussions.userId, operator: "eq" },

  createdAtMin: {
    type: "direct",
    column: discussions.createdAt,
    operator: "gte",
  },
  createdAtMax: {
    type: "direct",
    column: discussions.createdAt,
    operator: "lte",
  },

  updatedAtMin: {
    type: "direct",
    column: discussions.updatedAt,
    operator: "gte",
  },
  updatedAtMax: {
    type: "direct",
    column: discussions.updatedAt,
    operator: "lte",
  },

  user: {
    type: "relation",
    path: [{ table: users, on: [discussions.userId, users.id] }],
    column: users.name,
    operator: "ilike",
  },

  agents: {
    type: "relation",
    path: [
      { table: users, on: [discussions.userId, users.id] },
      { table: agents, on: [users.id, agents.userId] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  comments: {
    type: "relation",
    path: [{ table: comments, on: [discussions.id, comments.discussionId] }],
    column: comments.content,
    operator: "ilike",
  },
};

export const DiscussionEntity: EntityDefinition<DiscussionRow> = {
  table: discussions,
  queryKey: "discussions",
  idColumn: discussions.id,
  fields: discussionSearchFields,
};

export async function searchDiscussions(params: SearchParams) {
  return searchEntities<DiscussionRow>(DiscussionEntity, params);
}
