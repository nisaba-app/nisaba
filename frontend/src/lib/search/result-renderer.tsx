import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import {
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "../../components/ui/command";

import { getBookCoverUrl } from "./book-adapter";
import {
  AGGREGATE_CATEGORY,
  CATEGORY_CONFIG,
  ENTITY_CATEGORIES,
  getCategoryLabel,
  getRoutePrefix,
  type EntityCategory,
} from "./request-params";
import { hasActiveFilters } from "./search-args";
import { buildSearchHref } from "./url-params";
import type { Agent, Book, User } from "@/types";
import type { ResultSelection, ResultStatus } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";

const RESULT_LIST_CLASS =
  "min-h-12 max-h-100 scrollbar-thin scrollbar-thumb-muted overflow-y-auto rounded-sm scroll-pt-8 scroll-pb-1";

function isAgent(item: Book | Agent | User): item is Agent {
  return "aliases" in item;
}

interface ItemDisplay {
  title: string;
  subtitle: string;
  cover: string;
  kind: "book" | "person";
  id: string | number;
}

function getItemDisplay(item: Book | Agent | User): ItemDisplay {
  if ("title" in item && "contributors" in item) {
    return {
      title: item.title,
      subtitle: item.contributors?.[0]?.author ?? "",
      cover: getBookCoverUrl(item) ?? "",
      kind: "book",
      id: item.id,
    };
  }
  if (isAgent(item)) {
    return {
      title: item.name,
      subtitle: item.aliases?.[0] ?? "",
      cover: item.image ?? "",
      kind: "person",
      id: item.id,
    };
  }
  const userItem = item as User;
  return {
    title: userItem.fullName || userItem.name,
    subtitle: userItem.role ?? "",
    cover: userItem.image ?? "",
    kind: "person",
    id: userItem.id,
  };
}

const THUMBNAIL_CLASS = {
  book: "aspect-[1/1.6] h-[83px] w-auto",
  person: "h-[52px] w-[52px]",
} as const;

function initialOf(title: string): string {
  return title.trim().charAt(0).toUpperCase() || "?";
}

function ItemThumbnail({ info }: { info: ItemDisplay }) {
  const box = THUMBNAIL_CLASS[info.kind];
  if (!info.cover) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          box,
          "flex shrink-0 items-center justify-center rounded bg-muted text-xs font-semibold text-muted-foreground",
        )}
      >
        {initialOf(info.title)}
      </span>
    );
  }
  return (
    <img
      src={info.cover}
      alt={info.title}
      className={cn(box, "shrink-0 rounded object-cover")}
      width={52}
      height={info.kind === "book" ? 83 : 52}
    />
  );
}

function SearchItem({
  item,
  category,
  onSelect,
  args,
}: {
  item: Book | Agent | User;
  category: EntityCategory;
  onSelect: (args: SearchArgs) => void;
  args: SearchArgs;
}) {
  const router = useRouter();
  // cmdk routes both clicks and Enter through onSelect, so it owns
  // navigation. The anchor stays for semantics, prefetch and modified
  // clicks, and is only prevented from navigating a second time.
  const modifiedClick = useRef(false);
  const info = getItemDisplay(item);
  const href = getItemLink(category, info.id);

  return (
    <CommandItem
      value={`${info.title} — ${info.subtitle}`}
      onPointerDown={(e) => {
        modifiedClick.current =
          e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
      }}
      onSelect={() => {
        if (modifiedClick.current) return;
        onSelect({ ...args, query: info.title });
        router.push(href);
      }}
    >
      <Link
        href={href}
        className="flex items-center gap-2 min-w-0"
        onClick={(e) => {
          if (modifiedClick.current) return;
          e.preventDefault();
        }}
      >
        <ItemThumbnail info={info} />
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium truncate">{info.title}</span>
          <span className="text-xs text-muted-foreground truncate">
            {info.subtitle}
          </span>
        </div>
      </Link>
    </CommandItem>
  );
}

export interface ResultRendererProps {
  status: ResultStatus;
  selection: ResultSelection;
}

/**
 * The overlay only ever shows a capped first slice, so it needs a way out to
 * the full, paginated, shareable results page.
 */
function ViewAllResults({
  args,
  onDismiss,
}: {
  args: SearchArgs;
  onDismiss?: () => void;
}) {
  const href = buildSearchHref({
    query: args.query,
    category: args.category,
    order: args.order,
    domainValues: args.domainValues,
    genreValues: args.genreValues,
    topicValues: args.topicValues,
    langCodeValues: [],
  });

  return (
    <CommandItem
      value="view-all-results"
      onSelect={() => {
        onDismiss?.();
      }}
    >
      <Link
        href={href}
        onClick={onDismiss}
        className="flex w-full items-center justify-center gap-1 border-t border-border/50 px-2 py-3 text-xs text-muted-foreground hover:text-foreground"
      >
        View all results
      </Link>
    </CommandItem>
  );
}

export function getItemLink(category: EntityCategory, id: string | number) {
  return `${getRoutePrefix(category)}/${id}`;
}

export function ResultRenderer({ status, selection }: ResultRendererProps) {
  const { loading, results, category } = status;
  const { currentArgs, onSelect, onDismiss } = selection;
  const listRef = useRef<HTMLDivElement>(null);
  const [overflowed, setOverflowed] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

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
        <CommandEmpty>
          Searching {getCategoryLabel(category).toLowerCase()}...
        </CommandEmpty>
      </CommandList>
    );
  }

  const rows = results.data;
  const totalResults =
    rows.books.length + rows.agents.length + rows.users.length;

  if (totalResults === 0) {
    if (
      currentArgs.query.trim().length === 0 &&
      !hasActiveFilters(currentArgs)
    ) {
      return null;
    }
    return (
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        <CommandEmpty className="text-muted-foreground">
          No {getCategoryLabel(category).toLowerCase()} found.
        </CommandEmpty>
      </CommandList>
    );
  }

  if (category === AGGREGATE_CATEGORY) {
    const groups = ENTITY_CATEGORIES.map((key) => ({
      key,
      label: getCategoryLabel(key),
      items: rows[CATEGORY_CONFIG[key].resultsKey],
    })).filter(({ items }) => items.length > 0);

    return (
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        {groups.map(({ key, label, items }) => (
          <div key={key}>
            <button
              type="button"
              onClick={() =>
                setExpanded((prev) => ({
                  ...prev,
                  [key]: prev[key] === false ? true : false,
                }))
              }
              className="sticky top-0 z-10 w-full px-3 py-2 sm:py-3 md:py-3 sm:min-h-12 md:min-h-12 text-left text-sm font-medium text-muted-foreground hover:text-foreground flex items-center justify-between gap-2 bg-muted/40"
            >
              <span>{label}</span>
              <span>
                {expanded[key] !== false ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>
            {expanded[key] !== false ? (
              <CommandGroup key={`${key}-group`}>
                {items.map((item, idx) => (
                  <SearchItem
                    key={`${key}:${"id" in item ? String(item.id) : idx}`}
                    item={item}
                    category={key}
                    args={currentArgs}
                    onSelect={onSelect}
                  />
                ))}
              </CommandGroup>
            ) : null}
          </div>
        ))}
        {overflowed && !atBottom && (
          <div className="sticky bottom-0 z-10 px-2 py-1 text-xs text-muted-foreground text-center bg-popover/90 backdrop-blur-sm border-t border-border/50">
            More results below — scroll to see all
          </div>
        )}
        <ViewAllResults args={currentArgs} onDismiss={onDismiss} />
      </CommandList>
    );
  }

  const groupLabel = getCategoryLabel(category);
  const groupItems = rows[CATEGORY_CONFIG[category].resultsKey];

  return (
    <div>
      <button
        type="button"
        onClick={() =>
          setExpanded((prev) => ({
            ...prev,
            [category]: prev[category] === false ? true : false,
          }))
        }
        className="sticky top-0 z-10 w-full px-3 py-2 sm:py-3 md:py-3 sm:min-h-12 md:min-h-12 text-left text-sm font-medium text-muted-foreground hover:text-foreground flex items-center justify-between gap-2 bg-muted/40"
      >
        <span>{groupLabel}</span>
        <span>
          {expanded[category] !== false ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        {expanded[category] !== false && (
          <CommandGroup>
            {groupItems.map((item, idx) => (
              <SearchItem
                key={`${category}:${"id" in item ? String(item.id) : idx}`}
                item={item}
                category={category}
                args={currentArgs}
                onSelect={onSelect}
              />
            ))}
          </CommandGroup>
        )}
        {overflowed && !atBottom && (
          <div className="sticky bottom-0 z-10 px-2 py-1 text-xs text-muted-foreground text-center bg-popover/90 backdrop-blur-sm border-t border-border/50">
            More results below — scroll to see all
          </div>
        )}
        <ViewAllResults args={currentArgs} onDismiss={onDismiss} />
      </CommandList>
    </div>
  );
}
