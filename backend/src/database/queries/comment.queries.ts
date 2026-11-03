import {
  comments,
  users,
  agents,
  discussions,
  books,
  type Comment,
} from "@ft/shared/schema";
import {
  type SearchableField,
  searchEntities,
  type SearchParams,
} from "./search-engine";
import { type EntityDefinition } from "./hydrance";

const commentsSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: comments.id, operator: "eq" },

  userId: { type: "direct", column: comments.userId, operator: "eq" },

  discussionId: {
    type: "direct",
    column: comments.discussionId,
    operator: "eq",
  },

  parentId: { type: "direct", column: comments.parentId, operator: "eq" },

  content: { type: "direct", column: comments.content, operator: "ilike" },

  createdAtMin: {
    type: "direct",
    column: comments.createdAt,
    operator: "gte",
  },
  createdAtMax: {
    type: "direct",
    column: comments.createdAt,
    operator: "lte",
  },

  updatedAtMin: {
    type: "direct",
    column: comments.updatedAt,
    operator: "gte",
  },
  updatedAtMax: {
    type: "direct",
    column: comments.updatedAt,
    operator: "lte",
  },

  users: {
    type: "relation",
    path: [{ table: users, on: [comments.userId, users.id] }],
    column: users.name,
    operator: "ilike",
  },

  agents: {
    type: "relation",
    path: [
      { table: users, on: [comments.userId, users.id] },
      { table: agents, on: [users.id, agents.userId] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  discussion: {
    type: "relation",
    path: [{ table: discussions, on: [comments.discussionId, discussions.id] }],
    column: discussions.title,
    operator: "ilike",
  },

  book_title: {
    type: "relation",
    path: [
      { table: discussions, on: [comments.discussionId, discussions.id] },
      { table: books, on: [discussions.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
};

export const CommentEntity: EntityDefinition<Comment> = {
  table: comments,
  queryKey: "comments",
  idColumn: comments.id,
  fields: commentsSearchFields,
  hydrations: [
    {
      path: ["user"],
      columns: ["name"],
      as: "username",
    },
    {
      path: ["user"],
      columns: ["image"],
      as: "image",
    },
  ],
};

export async function searchComments(params: SearchParams) {
  return searchEntities<Comment>(CommentEntity, params);
}
