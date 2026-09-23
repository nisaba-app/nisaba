import {
  CommandList,
  CommandEmpty,
  CommandGroup,
} from "../../components/ui/command";
import { BookItem } from "../../components/search/BookItem";
import { GroupToggle } from "./group-toggle";
import type { Book } from "@/lib/books";
import { getBookKey } from "@/lib/books";
import type { ResultSelection, ResultStatus } from "@/lib/search/filter-types";

export interface ResultRendererProps {
  status: ResultStatus;
  selection: ResultSelection;
}

export function ResultRenderer({ status, selection }: ResultRendererProps) {
  const { loading, results, category } = status;
  const { currentArgs, onSelect } = selection;
  if (loading) {
    return (
      <CommandList className="min-h-12 max-h-50 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm">
        <CommandEmpty>Searching {category.toLowerCase()}...</CommandEmpty>
      </CommandList>
    );
  }

  if (results.length === 0) {
    return (
      <CommandList className="min-h-12 max-h-50 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm">
        <CommandEmpty>No {category.toLowerCase()} found.</CommandEmpty>
      </CommandList>
    );
  }

  if (category === "All") {
    const groups = [
      { key: "Books", items: results.filter((r) => r.cover !== "") },
      { key: "Authors", items: results.filter((r) => r.cover === "") },
      { key: "Users", items: [] },
    ];
    return (
      <CommandList className="min-h-12 max-h-50 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm">
        {groups.map(({ key, items }) => (
          <CommandGroup key={key}>
            <GroupToggle groupKey={key} label={key}>
              {items.map((item: Book, idx: number) => (
                <BookItem
                  key={`${key}:${getBookKey(item, idx)}`}
                  index={idx}
                  book={item}
                  onSelect={onSelect}
                  args={currentArgs}
                />
              ))}
            </GroupToggle>
          </CommandGroup>
        ))}
      </CommandList>
    );
  }

  return (
    <CommandList className="min-h-12 max-h-50 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm">
      <CommandGroup>
        <GroupToggle groupKey={category} label={category}>
          {results.map((book, idx) => (
            <BookItem
              key={getBookKey(book, idx)}
              index={idx}
              book={book}
              onSelect={onSelect}
              args={currentArgs}
            />
          ))}
        </GroupToggle>
      </CommandGroup>
    </CommandList>
  );
}
