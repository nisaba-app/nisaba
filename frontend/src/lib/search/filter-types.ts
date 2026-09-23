import type { Book } from "@/lib/books";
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

export interface ResultStatus {
  loading: boolean;
  results: Book[];
  category: string;
}

export interface ResultSelection {
  currentArgs: SearchArgs;
  onSelect: (args: SearchArgs) => void;
}

export interface FilterResults extends ResultSelection {
  results: Book[];
}
