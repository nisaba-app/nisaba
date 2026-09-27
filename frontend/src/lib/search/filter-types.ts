import type { ApiBook, ApiAgent, ApiUser } from "@/lib/fetch";
import type { SearchArgs } from "./search-args";

export interface FilterFieldGroup {
  values: string[];
  onChange: (values: string[]) => void;
}

export interface FilterValues {
  category: string;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
  order: string;
}

export interface FilterHandlers {
  onCategoryChange: (category: string) => void;
  onDomainChange: (values: string[]) => void;
  onGenreChange: (values: string[]) => void;
  onTopicChange: (values: string[]) => void;
  onOrderChange: (value: string) => void;
}

export interface FilterPanelState {
  showList: boolean;
  loading: boolean;
}

export interface SearchResults {
  books: ApiBook[];
  agents: ApiAgent[];
  users: ApiUser[];
}

export interface ResultStatus {
  loading: boolean;
  results: SearchResults;
  category: string;
}

export interface ResultSelection {
  currentArgs: SearchArgs;
  onSelect: (args: SearchArgs) => void;
}

export interface FilterResults extends ResultSelection {
  results: SearchResults;
}
