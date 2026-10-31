import { topics, books, booksTopics, type TopicRow } from "@ft/shared";
import {
  type SearchableField,
  type SearchParams,
  searchEntities,
} from "./search-engine";
import { type EntityDefinition } from "./hydrance";

const topicSearchFields: Record<string, SearchableField> = {
  id: { type: "direct", column: topics.id, operator: "eq" },

  name: { type: "direct", column: topics.name, operator: "ilike" },

  parent_id: { type: "direct", column: topics.parentId, operator: "eq" },

  booksTitle: {
    type: "relation",
    path: [
      { table: booksTopics, on: [topics.id, booksTopics.topicId] },
      { table: books, on: [booksTopics.bookId, books.id] },
    ],
    column: books.title,
    operator: "ilike",
  },
};

export const TopicEntity: EntityDefinition<TopicRow> = {
  table: topics,
  queryKey: "topics",
  idColumn: topics.id,
  fields: topicSearchFields,
};

export async function searchTopics(params: SearchParams) {
  return searchEntities<TopicRow>(TopicEntity, params);
}
