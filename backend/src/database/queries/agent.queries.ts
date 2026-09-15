import {
  agents,
  booksContributions,
  books,
  booksGenres,
  genres,
  domains,
  discussions,
  comments,
  booksTopics,
  topics,
  usersAgents,
  users,
  type Agent,
} from "../schema";
import { type EntityDefinition } from "./hydrance";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";

// Actualización del mapa con el operador de cada campo.

const agentSearchFields: Record<string, SearchableField> = {
  name: {
    type: "direct",
    column: agents.name,
    operator: "fuzzy",
    threshold: 0.2,
  },

  aliases: {
    type: "direct",
    column: agents.aliases,
    operator: "arrayContains",
  },

  id: { type: "direct", column: agents.id, operator: "eq" },

  pgId: { type: "direct", column: agents.pgId, operator: "eq" },

  userId: { type: "direct", column: agents.userId, operator: "eq" },

  birthDate: { type: "direct", column: agents.birthDate, operator: "eq" },

  deathDate: { type: "direct", column: agents.deathDate, operator: "eq" },

  externaUrls: { type: "direct", column: agents.externalUrls, operator: "eq" },

  createdAt: { type: "direct", column: agents.createdAt, operator: "eq" },

  updatedAt: { type: "direct", column: agents.updatedAt, operator: "eq" },

  dateStartAfter: {
    type: "direct",
    column: agents.birthDate,
    operator: "gte",
  },
  dateStartBefore: {
    type: "direct",
    column: agents.birthDate,
    operator: "lte",
  },

  dateEndBefore: {
    type: "direct",
    column: agents.deathDate,
    operator: "lte",
  },
  dateEndAfter: {
    type: "direct",
    column: agents.deathDate,
    operator: "gte",
  },

  createdAtMin: {
    type: "direct",
    column: agents.createdAt,
    operator: "gte",
  },
  createdAtMax: {
    type: "direct",
    column: agents.createdAt,
    operator: "lte",
  },

  updatedAtMin: {
    type: "direct",
    column: agents.updatedAt,
    operator: "gte",
  },
  updatedAtMax: {
    type: "direct",
    column: agents.updatedAt,
    operator: "lte",
  },

  booksTitle: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
  genres: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
      { table: booksGenres, on: [books.id, booksGenres.bookId] },
      { table: genres, on: [booksGenres.genreId, genres.id] },
    ],
    column: genres.name,
    operator: "ilike",
  },

  domain: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
      { table: domains, on: [books.domainId, domains.id] },
    ],
    column: domains.name,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussions, on: [agents.userId, discussions.userId] }],
    column: discussions.title,
    operator: "ilike",
  },
  comments: {
    type: "relation",
    path: [{ table: comments, on: [agents.userId, comments.userId] }],
    column: comments.content,
    operator: "ilike",
  },
  topic: {
    type: "relation",
    path: [
      {
        table: booksContributions,
        on: [agents.id, booksContributions.agentId],
      },
      { table: books, on: [booksContributions.bookId, books.id] },
      { table: booksTopics, on: [books.id, booksTopics.bookId] },
      { table: topics, on: [booksTopics.topicId, topics.id] },
    ],
    column: topics.name,
    operator: "ilike",
  },
  follower: {
    type: "relation",
    path:[
      {
        table: usersAgents,
        on: [agents.id, usersAgents.agentId],
      },
      {
        table: users,
        on: [usersAgents.userId, users.id],        
      }
    ],
    column: users.name,
    operator: "ilike",
  },
};

export const AgentsEntity: EntityDefinition<Agent> = {
  table: agents,
  queryKey: "agents",
  idColumn: agents.id,
  fields: agentSearchFields,
};

export async function searchAgents(params: SearchParams) {
  return searchEntities<Agent>(AgentsEntity, params);
}
