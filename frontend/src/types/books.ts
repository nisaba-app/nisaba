import type { Book as BookRow } from "@ft/shared/schema";

export type BookContributor = {
  author: string;
  role: string;
  agentId?: number;
  authorImage?: string | null;
};

export type Book = BookRow & {
  contributors: BookContributor[];
  genre: string[];
  domain: string;
  discussionCount?: number;
  topics?: string[];
  formats?: Array<{ mimeType: string; fileUrl: string }>;
  favouritesCount?: number;
};
