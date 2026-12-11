import { useRouter } from "next/navigation";
import { Fragment, useRef, useState, useEffect } from "react";
import { GroupToggle } from "./group-toggle";
import {
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "../../components/ui/command";

import { getAgentImageUrl } from "@/lib/agents";
import { useImageWithFallback } from "@/lib/hooks/use-image-with-fallback";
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
import {
  getUserLabel,
  UserResultRow,
} from "@/components/Results/user-result-row";
import type { Agent, Book, User } from "@/types";
import type { ResultSelection, ResultStatus } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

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
      cover: getAgentImageUrl(item) ?? "",
      kind: "person",
      id: item.id,
    };
  }
  const userItem = item as User;
  return {
    title: getUserLabel(userItem),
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
  const { src: cover, onError } = useImageWithFallback(info.cover);
  const box = THUMBNAIL_CLASS[info.kind];

  if (!cover) {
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
  // Load covers directly, backend redirects and external hosts aren't
  // reliable with Next's image optimizer.
  return (
    <img
      src={cover}
      alt={info.title}
      className={cn(box, "shrink-0 rounded object-cover")}
      width={52}
      height={info.kind === "book" ? 83 : 52}
      onError={onError}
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
  const isUser = category === "Users";

  return (
    <CommandItem
      className="p-0"
      hideCheckIcon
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
        className={cn(
          "flex w-full min-w-0 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          !isUser && "items-center gap-2 px-2 py-1.5",
        )}
        onClick={(e) => {
          if (modifiedClick.current) return;
          e.preventDefault();
        }}
      >
        {isUser ? (
          <UserResultRow user={item as User} />
        ) : (
          <>
            <ItemThumbnail info={info} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium truncate">{info.title}</span>
              <span className="text-xs text-muted-foreground truncate">
                {info.subtitle}
              </span>
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </>
        )}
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
        className="flex w-full items-center justify-center gap-1 rounded-sm border-t border-border/50 px-2 py-3 text-xs text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        View all results
      </Link>
    </CommandItem>
  );
}

function getItemLink(category: EntityCategory, id: string | number) {
  return `${getRoutePrefix(category)}/${id}`;
}

export function ResultRenderer({ status, selection }: ResultRendererProps) {
  const { loading, results, category } = status;
  const { currentArgs, onSelect, onDismiss } = selection;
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
      // cmdk's input always references its listbox through `aria-controls`.
      // so need to keep a hidden listbox in the DOM even when the dropdown is closed.
      return <CommandList hidden ref={listRef} />;
    }
    return (
      <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
        <CommandEmpty className="text-muted-foreground">
          No {getCategoryLabel(category).toLowerCase()} found.
        </CommandEmpty>
      </CommandList>
    );
  }

  // `All` shows every non-empty bucket; a specific category shows just its own.
  const groups =
    category === AGGREGATE_CATEGORY
      ? ENTITY_CATEGORIES.map((key) => ({
          key,
          label: getCategoryLabel(key),
          items: rows[CATEGORY_CONFIG[key].resultsKey],
        })).filter(({ items }) => items.length > 0)
      : [
          {
            key: category,
            label: getCategoryLabel(category),
            items: rows[CATEGORY_CONFIG[category].resultsKey],
          },
        ];

  return (
    <CommandList ref={listRef} className={RESULT_LIST_CLASS}>
      {groups.map(({ key, label, items }) => (
        <GroupToggle key={key} groupKey={key} label={label}>
          <CommandGroup>
            {items.map((item, index) => (
              <Fragment key={`${key}:${item.id}`}>
                {index > 0 && <CommandSeparator className="bg-border/50" />}
                <SearchItem
                  item={item}
                  category={key}
                  args={currentArgs}
                  onSelect={onSelect}
                />
              </Fragment>
            ))}
          </CommandGroup>
        </GroupToggle>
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
