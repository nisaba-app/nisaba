import type { Agent, Book, User } from "@/types";
import type { SearchArgs } from "./search-args";
import type { SearchCategory } from "./request-params";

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

export interface SearchResults {
  books: Book[];
  agents: Agent[];
  users: User[];
}

export interface ResultStatus {
  loading: boolean;
  results: SearchResults;
  category: SearchCategory;
}

export interface ResultSelection {
  currentArgs: SearchArgs;
  onSelect: (args: SearchArgs) => void;
}

export interface FilterResults extends ResultSelection {
  results: SearchResults;
}
