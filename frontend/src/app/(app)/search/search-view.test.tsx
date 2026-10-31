// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Agent, Book, SearchData, SearchMeta } from "@ft/shared";
import { DEFAULT_ORDER } from "@/lib/search/request-params";
import type { SearchUrlState } from "@/lib/search/url-params";
import { SearchResultsView } from "./search-view";
import { User } from "@/lib/auth-client";
//import type { Agent, Book, User } from "@/types";

const { routerPush } = vi.hoisted(() => ({ routerPush: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPush }),
}));

let root: Root | null = null;
let container: HTMLElement | null = null;

const act = React.act;

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 42,
    pgId: null,
    title: "The King in Yellow",
    alternativeTitles: null,
    description: "A book of short stories.",
    langCode: "en",
    domainId: 1,
    issuedDate: null,
    viewCount: 0,
    downloadCount: 0,
    pgDownloadCount: 0,
    smCoverImageUrl: null,
    mdCoverImageUrl: null,
    lgCoverImageUrl: null,
    licenseStatement: "Public domain",
    createdAt: new Date(0).toISOString(),
    updatedAt: null,
    contributors: [
      { author: "Robert W. Chambers", role: "author", agentId: 7 },
    ],
    genre: ["Fantasy"],
    domain: "Fiction & Novels",
    ...overrides,
  };
}

function makeAgent(overrides: Partial<Agent> = {}): Agent {
  return {
    id: 9,
    name: "Ambrose Bierce",
    aliases: ["Sarcastic Ghost"],
    image: null,
    bio: null,
    externalUrls: null,
    userId: null,
    pgId: null,
    birthDate: null,
    deathDate: null,
    createdAt: new Date(0).toISOString(),
    updatedAt: null,
    titles: [],
    booksCover: [],
    ...overrides,
  };
}

const STATE: SearchUrlState = {
  query: "yellow",
  category: "All",
  order: DEFAULT_ORDER,
  domainValues: [],
  genreValues: [],
  topicValues: [],
};

function mount(): HTMLElement {
  const data: SearchData<Book, Agent, User> = {
    books: [makeBook()],
    agents: [makeAgent()],
    users: [],
  };
  const meta: SearchMeta = { books: null, agents: null, users: null };
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root?.render(<SearchResultsView data={data} meta={meta} state={STATE} />),
  );
  if (!container) throw new Error("the results are not mounted");
  return container;
}

/**
 * One wrapper per row, per width.
 *
 * Both cards are in the DOM on every width; which one is on screen is CSS.
 * Each wrapper therefore has to hold exactly one card, or the width that is
 * not `display:none` would show the reader's row twice over.
 */
function wrappers(side: "compact" | "full"): HTMLElement[] {
  const selector =
    side === "compact"
      ? 'div[class~="sm:hidden"]'
      : 'div[class~="hidden"][class~="sm:block"]';
  return Array.from(document.querySelectorAll<HTMLElement>(selector));
}

function occurrences(node: ParentNode, needle: string): number {
  return (node.textContent ?? "").split(needle).length - 1;
}

beforeEach(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(async () => {
  await act(async () => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  routerPush.mockReset();
});

describe("SearchResultsView row widths", () => {
  it("gives every book and author row a compact and a full card", () => {
    mount();
    expect(wrappers("compact")).toHaveLength(2);
    expect(wrappers("full")).toHaveLength(2);
    for (const wrapper of [...wrappers("compact"), ...wrappers("full")]) {
      expect(wrapper.querySelectorAll('[data-slot="card"]')).toHaveLength(1);
    }
  });

  it("renders the compact card from the API book, not the mapped one", () => {
    mount();
    const [bookRow] = wrappers("compact");
    expect(bookRow.textContent).toContain("The King in Yellow");
    expect(bookRow.textContent).toContain("Robert W. Chambers");
  });

  it("names an author once in the compact card", () => {
    mount();
    const authorRow = wrappers("compact")[1];
    expect(occurrences(authorRow, "Ambrose Bierce")).toBe(1);
    expect(occurrences(authorRow, "Sarcastic Ghost")).toBe(1);
  });

  it("keeps one stretched card link per wrapper", () => {
    mount();
    for (const wrapper of [...wrappers("compact"), ...wrappers("full")]) {
      // Every card, book or author, stretches exactly one link over itself.
      // A book also links its contributor, so count the stretched target by
      // its stacking contract rather than by its `View …` name.
      expect(
        wrapper.querySelectorAll('a[class~="absolute"][class~="inset-0"]'),
      ).toHaveLength(1);
    }
  });

  it("points each row at its own entity", () => {
    mount();
    const hrefs = (row: HTMLElement) =>
      Array.from(row.querySelectorAll("a")).map((link) =>
        link.getAttribute("href"),
      );
    const [bookCompact, authorCompact] = wrappers("compact");
    const [bookFull, authorFull] = wrappers("full");

    for (const bookRow of [bookCompact, bookFull]) {
      expect(hrefs(bookRow)).toContain("/books/42");
      expect(hrefs(bookRow)).not.toContain("/agents/9");
    }
    for (const authorRow of [authorCompact, authorFull]) {
      expect(hrefs(authorRow)).toContain("/agents/9");
      // An agent id is not a book id, so the author row must never reach the
      // book route the shared card used to build for both kinds.
      expect(hrefs(authorRow)).not.toContain("/books/9");
    }
  });
});
