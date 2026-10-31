import type { SearchEnvelope } from "@ft/shared";
import type { Agent, Book } from "@ft/shared";
import type { SearchArgs } from "./search-args";
import type { SearchCategory } from "./request-params";
import { User } from "../auth-client";

/**
 * Result buckets plus the per-bucket meta returned by `GET /api/search`.
 * A `null` meta means the bucket was not searched.
 */
export type SearchResults = SearchEnvelope<Book, Agent, User>;

/** The buckets alone, for consumers that only need the rows. */
export type SearchRows = SearchResults["data"];

export interface FilterFieldGroup {
  values: string[];
  onChange: (values: string[]) => void;
}

export interface FilterHandlers {
  onCategoryChange: (category: SearchCategory) => void;
  onDomainChange: (values: string[]) => void;
  onGenreChange: (values: string[]) => void;
  onTopicChange: (values: string[]) => void;
  onOrderChange: (value: SearchArgs["order"]) => void;
}

export interface FilterPanelState {
  showList: boolean;
  loading: boolean;
}

export interface ResultStatus {
  loading: boolean;
  results: SearchResults;
  category: SearchCategory;
}

export interface ResultSelection {
  currentArgs: SearchArgs;
  onSelect: (args: SearchArgs) => void;
  /**
   * Collapses the overlay without touching the query or filters, so the input
   * keeps what was typed. Same action the backdrop and outside clicks use.
   */
  onDismiss?: () => void;
}

export interface FilterResults extends ResultSelection {
  results: SearchResults;
}
