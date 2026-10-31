import type { BookRow } from "../database-schemas";
import type { Serialized } from "./serialized";

export type BookContributor = {
  author: string;
  role: string;
  agentId?: number;
};

export type Book = Serialized<BookRow> & {
  contributors: BookContributor[];
  genre: string[];
  domain: string;
  discussionCount?: number;
  topics?: string[];
  formats?: { mimeType: string; fileUrl: string }[];
  favouritesCount?: number;
};

export interface Book2 {
  title: string;
  author: string;
  cover: string;
  /** Stable transport id when mapped from ApiBook/Agent; absent for hand-built fixtures. */
  id?: string | number;
  /** Origin of the display row; used only for key/value disambiguation. */
  kind?: "book" | "agent";
}
