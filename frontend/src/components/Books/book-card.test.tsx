// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BookCard } from "./book-card";
import type { Book } from "@/types";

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
    createdAt: new Date(0),
    updatedAt: null,
    contributors: [
      { author: "Robert W. Chambers", role: "author", agentId: 7 },
    ],
    genre: ["Fantasy"],
    domain: "Fiction & Novels",
    ...overrides,
  };
}

/** Mounts one card and hands back the container the tests query. */
function card(overrides: Partial<Book> = {}): HTMLElement {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(<BookCard book={makeBook(overrides)} />));
  if (!container) throw new Error("the card is not mounted");
  return container;
}

const TAG_LABEL_PREFIX = "Search ";

/** The tag pills in render order, as the `<facet> <label>` they announce. */
function tags(): string[] {
  return Array.from(document.querySelectorAll("a[aria-label]"))
    .map((link) => link.getAttribute("aria-label") ?? "")
    .filter((label) => label.startsWith(TAG_LABEL_PREFIX))
    .map((label) => label.slice(TAG_LABEL_PREFIX.length));
}

function hrefOf(label: string): string | null {
  const link = document.querySelector(`a[aria-label="${label}"]`);
  if (!link) throw new Error(`no link labelled ${label}`);
  return link.getAttribute("href");
}

function query(selector: string): Element {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`no element matching ${selector}`);
  return element;
}

function classTokens(element: Element): string[] {
  return (element.getAttribute("class") ?? "").split(/\s+/);
}

/**
 * Dispatches a bubbling click.
 *
 * Only the component's own handlers are observable here. jsdom has no
 * navigation, and `next/link` routes through Next's navigator module rather
 * than the `useRouter` this file mocks — so asserting that a link did *not*
 * navigate proves nothing: it holds just as well when the link points
 * straight at the book. Assert on what the card renders, not on where a link
 * would have taken the user.
 */
function click(target: Element) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  act(() => {
    target.dispatchEvent(event);
  });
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

describe("BookCard tags", () => {
  it("links a genre tag to a facet-only book search", () => {
    card();
    expect(hrefOf("Search genre Fantasy")).toBe(
      "/search?category=Books&genre=Fantasy",
    );
  });

  it("links a topic tag to a facet-only book search", () => {
    card({ topics: ["Chess"] });
    expect(hrefOf("Search topic Chess")).toBe(
      "/search?category=Books&topic=Chess",
    );
  });

  it("caps the tags at two genres and one topic", () => {
    card({
      genre: ["Fantasy", "Horror", "Classics"],
      topics: ["Chess", "War"],
    });
    expect(tags()).toEqual(["genre Fantasy", "genre Horror", "topic Chess"]);
  });

  it("counts only real labels against the genre cap", () => {
    card({ genre: ["", "", "Horror"] });
    expect(tags()).toEqual(["genre Horror"]);
  });

  it("drops tags with an empty label", () => {
    card({ genre: ["", "Fantasy"], topics: [""] });
    expect(tags()).toEqual(["genre Fantasy"]);
  });

  it("renders no tags for a book that carries none", () => {
    card({ genre: [] });
    expect(tags()).toEqual([]);
    expect(document.querySelectorAll("a")).toHaveLength(1);
  });
});

describe("BookCard links", () => {
  it("keeps exactly one link to the book, stretched over the card", () => {
    card();
    const bookLinks = Array.from(document.querySelectorAll("a")).filter(
      (link) => link.getAttribute("href") === "/books/42",
    );
    expect(bookLinks).toHaveLength(1);
    expect(classTokens(bookLinks[0])).toContain("absolute");
    expect(classTokens(bookLinks[0])).toContain("inset-0");
    // The wrapper anchor used to name the card; the overlay keeps that name.
    expect(bookLinks[0].getAttribute("aria-label")).toBe(
      "View The King in Yellow",
    );
  });

  it("nests no anchors", () => {
    card({ topics: ["Chess"] });
    expect(document.querySelectorAll("a a")).toHaveLength(0);
  });

  it("still routes the author to the agent", () => {
    card();
    click(query('button[aria-label^="View agent"]'));
    expect(routerPush).toHaveBeenCalledWith("/agents/7");
  });

  it("renders the author as plain text when there is no agent to route to", () => {
    const mounted = card({
      contributors: [{ author: "Anonymous", role: "author" }],
    });
    expect(
      document.querySelector('button[aria-label^="View agent"]'),
    ).toBeNull();
    expect(mounted.textContent).toContain("Anonymous");
  });
});

/**
 * The stretched link is a sibling of the card's controls, so only stacking
 * keeps a click on them off the link underneath. jsdom has no layout, so the
 * stacking context is the contract these assert.
 */
describe("BookCard click targets above the stretched link", () => {
  it("stacks the action buttons, the author and the download menu above it", () => {
    card();
    for (const selector of [
      '[data-slot="card-action"]',
      'button[aria-label^="View agent"]',
      '[data-slot="dropdown-menu-trigger"]',
    ]) {
      expect(classTokens(query(selector))).toContain("relative");
      expect(classTokens(query(selector))).toContain("z-10");
    }
  });

  it("positions the card as the stretched link's containing block", () => {
    card();
    expect(classTokens(query('[data-slot="card"]'))).toContain("relative");
  });
});
