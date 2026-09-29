import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import {
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "../../components/ui/command";
import { GroupToggle } from "./group-toggle";
import { AGGREGATE_CATEGORY } from "./request-params";
import { hasActiveFilters } from "./search-args";
import type { ApiBook, ApiAgent, ApiUser } from "@/lib/fetch";
import type { ResultSelection, ResultStatus } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";
import Link from "next/link";

const RESULT_LIST_CLASS =
  "min-h-12 max-h-100 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm scroll-pt-8 scroll-pb-1";

function isAgent(item: ApiBook | ApiAgent | ApiUser): item is ApiAgent {
  return "aliases" in item;
}

function getItemDisplay(item: ApiBook | ApiAgent | ApiUser): {
  title: string;
  subtitle: string;
  cover: string;
  id: string | number;
} {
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
  key?: string | number;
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
          className={
            "title" in item && "contributors" in item
              ? "aspect-[1/1.6] h-[83px] w-auto rounded object-cover shrink-0"
              : "aspect-square h-[52px] w-[52px] rounded object-cover shrink-0"
          }
          width={"title" in item && "contributors" in item ? 52 : 52}
          height={"title" in item && "contributors" in item ? 83 : 52}
        />
      ) : (
        <div
          role="img"
          aria-label={info.title}
          className={
            "title" in item && "contributors" in item
              ? "aspect-[1/1.6] h-[83px] w-auto rounded shrink-0 bg-muted"
              : "aspect-square h-[52px] w-[52px] rounded shrink-0 bg-muted"
          }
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

export function getItemLink(label: string, id: string | number) {
  if (label === "Authors") return `/agents/${id}`;
  else if (label === "Users") return `/users/${id}`;
  else return `/books/${id}`;
}

export function ResultRenderer({ status, selection }: ResultRendererProps) {
  const { loading, results, category } = status;
  const { currentArgs, onSelect } = selection;
  const listRef = useRef<HTMLDivElement>(null);
  const [overflowed, setOverflowed] = useState(false);
  const [atBottom, setAtBottom] = useState(true);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const check = () => {
      setOverflowed(el.scrollHeight > el.clientHeight);
      setAtBottom(el.scrollHeight - el.scrollTop <= el.clientHeight + 1);
    };
    check();
    el.addEventListener("scroll", check);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      ro.disconnect();
    };
  }, [results, category, loading]);

  if (loading) {
    return (
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        <CommandEmpty>Searching {category.toLowerCase()}...</CommandEmpty>
      </CommandList>
    );
  }

  const totalResults =
    results.books.length + results.agents.length + results.users.length;

  if (totalResults === 0) {
    if (currentArgs.query.trim().length === 0 && !hasActiveFilters(currentArgs)) {
      return null;
    }
    return (
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        <CommandEmpty className="text-muted-foreground">
          No {category.toLowerCase()} found.
        </CommandEmpty>
      </CommandList>
    );
  }

  if (category === AGGREGATE_CATEGORY) {
    const groups: {
      key: string;
      label: string;
      items: (ApiBook | ApiAgent | ApiUser)[];
    }[] = [];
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
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        {groups.map(({ key, label, items }) => (
          <CommandGroup key={key}>
            <GroupToggle groupKey={key} label={label}>
              {items.map((item, idx) => (
                <Link
                  href={getItemLink(label, item.id)}
                  key={`${key}:${"id" in item ? String(item.id) : idx}`}
                >
                  <SearchItem
                    item={item}
                    args={currentArgs}
                    onSelect={onSelect}
                  />
                </Link>
              ))}
            </GroupToggle>
          </CommandGroup>
        ))}
        {overflowed && !atBottom && (
          <div className="sticky bottom-0 z-10 px-2 py-1 text-xs text-muted-foreground text-center bg-popover/90 backdrop-blur-sm border-t border-border/50">
            More results below — scroll to see all
          </div>
        )}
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
    <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
      <CommandGroup>
        <GroupToggle groupKey={groupKey} label={groupKey}>
          {groupItems.map((item, idx) => (
            <Link
              href={getItemLink(groupKey, item.id)}
              key={`${groupKey}:${"id" in item ? String(item.id) : idx}`}
            >
              <SearchItem item={item} args={currentArgs} onSelect={onSelect} />
            </Link>
          ))}
        </GroupToggle>
      </CommandGroup>
      {overflowed && !atBottom && (
        <div className="sticky bottom-0 z-10 px-2 py-1 text-xs text-muted-foreground text-center bg-popover/90 backdrop-blur-sm border-t border-border/50">
          More results below — scroll to see all
        </div>
      )}
    </CommandList>
  );
}
