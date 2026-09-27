import Image from "next/image";
import {
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "../../components/ui/command";
import { GroupToggle } from "./group-toggle";
import type { ApiBook, ApiAgent, ApiUser } from "@/lib/fetch";
import type { ResultSelection, ResultStatus } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";

const RESULT_LIST_CLASS =
  "min-h-12 max-h-50 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm scroll-pt-8 scroll-pb-1";

function isAgent(item: ApiBook | ApiAgent | ApiUser): item is ApiAgent {
  return "aliases" in item;
}

function getItemDisplay(
  item: ApiBook | ApiAgent | ApiUser,
): { title: string; subtitle: string; cover: string; id: string | number } {
  if ("title" in item && "contributors" in item) {
    return {
      title: item.title,
      subtitle: item.contributors?.[0]?.author ?? "",
      cover:
        item.smCoverImageUrl ??
        item.mdCoverImageUrl ??
        item.lgCoverImageUrl ??
        "",
      id: item.id,
    };
  }
  if (isAgent(item)) {
    return {
      title: item.name,
      subtitle: item.aliases?.[0] ?? "",
      cover: "",
      id: item.id,
    };
  }
  const userItem = item as ApiUser;
  return {
    title: userItem.fullName || userItem.name,
    subtitle: userItem.role ?? "",
    cover: userItem.image ?? "",
    id: userItem.id,
  };
}

function SearchItem({
  item,
  onSelect,
  args,
}: {
  item: ApiBook | ApiAgent | ApiUser;
  onSelect: (args: SearchArgs) => void;
  args: SearchArgs;
}) {
  const info = getItemDisplay(item);
  return (
    <CommandItem
      value={`${info.title} — ${info.subtitle}`}
      onSelect={() => onSelect({ ...args, query: info.title })}
    >
      {info.cover ? (
        <Image
          src={info.cover}
          alt={info.title}
          className="aspect-[1/1.6] h-10 w-auto rounded object-cover shrink-0"
          width={40}
          height={64}
        />
      ) : (
        <div
          role="img"
          aria-label={info.title}
          className="aspect-[1/1.6] h-10 w-auto rounded shrink-0 bg-muted"
        />
      )}
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium truncate">{info.title}</span>
        <span className="text-xs text-muted-foreground truncate">
          {info.subtitle}
        </span>
      </div>
    </CommandItem>
  );
}

export interface ResultRendererProps {
  status: ResultStatus;
  selection: ResultSelection;
}

export function ResultRenderer({ status, selection }: ResultRendererProps) {
  const { loading, results, category } = status;
  const { currentArgs, onSelect } = selection;

  if (loading) {
    return (
      <CommandList className={RESULT_LIST_CLASS}>
        <CommandEmpty>Searching {category.toLowerCase()}...</CommandEmpty>
      </CommandList>
    );
  }

  const totalResults =
    results.books.length + results.agents.length + results.users.length;

  if (totalResults === 0) {
    if (currentArgs.query.trim().length === 0) {
      return null;
    }
    return (
      <CommandList className={RESULT_LIST_CLASS}>
        <CommandEmpty className="text-muted-foreground">
          No {category.toLowerCase()} found.
        </CommandEmpty>
      </CommandList>
    );
  }

  if (category === "All") {
    const groups: { key: string; label: string; items: (ApiBook | ApiAgent | ApiUser)[] }[] = [];
    if (results.books.length > 0) {
      groups.push({ key: "Books", label: "Books", items: results.books });
    }
    if (results.agents.length > 0) {
      groups.push({ key: "Authors", label: "Authors", items: results.agents });
    }
    if (results.users.length > 0) {
      groups.push({ key: "Users", label: "Users", items: results.users });
    }

    return (
      <CommandList className={RESULT_LIST_CLASS}>
        {groups.map(({ key, label, items }) => (
          <CommandGroup key={key}>
            <GroupToggle groupKey={key} label={label}>
              {items.map((item, idx) => (
                <SearchItem
                  key={`${key}:${"id" in item ? String(item.id) : idx}`}
                  item={item}
                  args={currentArgs}
                  onSelect={onSelect}
                />
              ))}
            </GroupToggle>
          </CommandGroup>
        ))}
      </CommandList>
    );
  }

  const groupKey = category;
  const groupItems: (ApiBook | ApiAgent | ApiUser)[] =
    category === "Books"
      ? results.books
      : category === "Authors"
        ? results.agents
        : results.users;

  return (
    <CommandList className={RESULT_LIST_CLASS}>
      <CommandGroup>
        <GroupToggle groupKey={groupKey} label={groupKey}>
          {groupItems.map((item, idx) => (
            <SearchItem
              key={`${groupKey}:${"id" in item ? String(item.id) : idx}`}
              item={item}
              args={currentArgs}
              onSelect={onSelect}
            />
          ))}
        </GroupToggle>
      </CommandGroup>
    </CommandList>
  );
}
