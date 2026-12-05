import {
  books,
  booksContributions,
  agents,
  booksTopics,
  topics,
  domains,
  genres,
  formats,
  discussions,
  comments,
  booksGenres,
  type Book,
} from "@ft/shared/schema";
import { type EntityDefinition } from "./hydrance";
import {
  searchEntities,
  type SearchableField,
  type SearchParams,
} from "./search-engine";

const bookSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: books.id, operator: "eq" },
  pgId: { type: "direct", column: books.pgId, operator: "eq" },

  //title: { type: "direct", column: books.title, operator: "ilike" },

  title: {
    type: "direct",
    column: books.title,
    operator: "fuzzy",
    threshold: 0.15,
  },

  alternativeTitles: {
    type: "direct",
    column: books.alternativeTitles,
    operator: "arrayContains",
  },

  langCode: { type: "direct", column: books.langCode, operator: "eq" },

  domainId: { type: "direct", column: books.domainId, operator: "eq" },

  issuedDate: { type: "direct", column: books.issuedDate, operator: "eq" },

  issuedDateBefore: {
    type: "direct",
    column: books.issuedDate,
    operator: "lte",
  },
  issuedDateAfter: {
    type: "direct",
    column: books.issuedDate,
    operator: "gte",
  },

  viewCountMin: { type: "direct", column: books.viewCount, operator: "gte" },
  viewCountMax: { type: "direct", column: books.viewCount, operator: "lte" },

  downloadCount: {
    type: "direct",
    column: books.downloadCount,
    operator: "eq",
  },

  pgDownloadCount: {
    type: "direct",
    column: books.pgDownloadCount,
    operator: "eq",
  },

  pgDownloadCountMin: {
    type: "direct",
    column: books.pgDownloadCount,
    operator: "gte",
  },
  pgDownloadCountMax: {
    type: "direct",
    column: books.pgDownloadCount,
    operator: "lte",
  },

  licenseStatement: {
    type: "direct",
    column: books.licenseStatement,
    operator: "eq",
  },

  createdAt: { type: "direct", column: books.createdAt, operator: "eq" },

  updatedAt: { type: "direct", column: books.updatedAt, operator: "eq" },

  createdAtMin: { type: "direct", column: books.createdAt, operator: "gte" },
  createdAtMax: { type: "direct", column: books.createdAt, operator: "lte" },

  updatedAtMin: { type: "direct", column: books.updatedAt, operator: "gte" },
  updatedAtMax: { type: "direct", column: books.updatedAt, operator: "lte" },

  topics: {
    type: "relation",
    path: [
      { table: booksTopics, on: [books.id, booksTopics.bookId] },
      { table: topics, on: [booksTopics.topicId, topics.id] },
    ],
    column: topics.name,
    operator: "ilike",
  },

  topicIds: {
    type: "relation",
    path: [{ table: booksTopics, on: [books.id, booksTopics.bookId] }],
    column: booksTopics.topicId,
    operator: "eq",
  },

  role: {
    type: "relation",
    path: [
      { table: booksContributions, on: [books.id, booksContributions.bookId] },
    ],
    column: booksContributions.role,
    operator: "ilike",
  },

  domains: {
    type: "relation",
    path: [{ table: domains, on: [books.domainId, domains.id] }],
    column: domains.name,
    operator: "ilike",
  },

  genres: {
    type: "relation",
    path: [
      { table: booksGenres, on: [books.id, booksGenres.bookId] },
      { table: genres, on: [booksGenres.genreId, genres.id] },
    ],
    column: genres.name,
    operator: "ilike",
  },

  formats: {
    type: "relation",
    path: [{ table: formats, on: [books.id, formats.bookId] }],
    column: formats.mimeType,
    operator: "eq",
  },

  agents: {
    type: "relation",
    path: [
      { table: booksContributions, on: [books.id, booksContributions.bookId] },
      { table: agents, on: [booksContributions.agentId, agents.id] },
    ],
    column: agents.name,
    operator: "ilike",
  },

  discussions: {
    type: "relation",
    path: [{ table: discussions, on: [books.id, discussions.bookId] }],
    column: discussions.title,
    operator: "ilike",
  },

  comments: {
    type: "relation",
    path: [
      { table: discussions, on: [books.id, discussions.bookId] },
      { table: comments, on: [discussions.id, comments.discussionId] },
    ],
    column: comments.content,
    operator: "ilike",
  },
};

export const BookEntity: EntityDefinition<Book> = {
  table: books,
  queryKey: "books",
  idColumn: books.id,
  fields: bookSearchFields,
  aggregates: [
    { table: discussions, column: discussions.bookId, as: "discussionCount" },
  ],
  hydrations: [
    {
      path: ["agents"],
      as: "contributors",
      fields: [
        { columns: ["role"] }, // -> "role": "author"
        { path: ["agent"], columns: ["name"], as: "author" }, // -> "author": "Beaumont, Francis"
        { path: ["agent"], columns: ["id"], as: "agentId" }, // -> "agentId": 42
        { path: ["agent"], columns: ["image"], as: "authorImage" }, // -> "authorImage": "https://..."
      ],
    },
    {
      path: ["genres", "genre"],
      columns: ["name"],
      as: "genre",
    },
    {
      path: ["domain"],
      columns: ["name"],
      as: "domain",
    },
    {
      path: ["formats"],
      as: "formats",
      fields: [{ columns: ["mimeType"] }, { columns: ["fileUrl"] }],
    },
  ],
};

export async function searchBooks(params: SearchParams) {
  return searchEntities<Book>(BookEntity, params);
}
