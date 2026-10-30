// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ResultCard } from "./result-card";
import type { Agent, Book } from "@/types";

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

/** An author row as `/search?category=Authors` hands it over. */
function makeAgent(overrides: Partial<Agent> = {}): Agent {
  return {
    id: 9,
    name: "Ambrose Bierce",
    aliases: ["Sarcastic Ghost"],
    image: null,
    bio: "An American soldier, poet and satirist.",
    externalUrls: null,
    userId: null,
    pgId: null,
    birthDate: null,
    deathDate: null,
    createdAt: new Date(0),
    updatedAt: null,
    titles: [],
    booksCover: [],
    ...overrides,
  };
}

function mount(element: React.ReactElement): HTMLElement {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(element));
  if (!container) throw new Error("the card is not mounted");
  return container;
}

/** Mounts one card and hands back the container the tests query. */
function card(overrides: Partial<Book> = {}): HTMLElement {
  return mount(<ResultCard item={makeBook(overrides)} />);
}

/** Mounts one card over an author row. */
function authorCard(overrides: Partial<Agent> = {}): HTMLElement {
  return mount(<ResultCard item={makeAgent(overrides)} />);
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

function queryOrNull(selector: string): Element | null {
  return document.querySelector(selector);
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

function text(node: ParentNode): string {
  return node.textContent ?? "";
}

/** Spies on the clipboard writes the copy-link button makes. */
function stubClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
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
});

describe("ResultCard tags", () => {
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

  it("links the domain tag to a facet-only book search", () => {
    card();
    expect(hrefOf("Search domain Fiction & Novels")).toBe(
      "/search?category=Books&domain=Fiction+%26+Novels",
    );
  });

  it("caps the tags at one domain, two genres and one topic", () => {
    card({
      genre: ["Fantasy", "Horror", "Classics"],
      topics: ["Chess", "War"],
    });
    expect(tags()).toEqual([
      "domain Fiction & Novels",
      "genre Fantasy",
      "genre Horror",
      "topic Chess",
    ]);
  });

  it("counts only real labels against the genre cap", () => {
    card({ genre: ["", "", "Horror"] });
    expect(tags()).toEqual(["domain Fiction & Novels", "genre Horror"]);
  });

  it("drops tags with an empty label", () => {
    card({ genre: ["", "Fantasy"], topics: [""] });
    expect(tags()).toEqual(["domain Fiction & Novels", "genre Fantasy"]);
  });

  it("renders no tags for a book that carries none", () => {
    card({ genre: [], domain: "" });
    expect(tags()).toEqual([]);
    // Only the stretched card link and the contributor's agent link remain.
    expect(document.querySelectorAll("a")).toHaveLength(2);
  });
});

describe("ResultCard links", () => {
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

  it("links the author to their agent", () => {
    card();
    expect(hrefOf("View agent: Robert W. Chambers")).toBe("/agents/7");
  });

  it("renders the author as plain text when there is no agent to route to", () => {
    const mounted = card({
      contributors: [{ author: "Anonymous", role: "author" }],
    });
    expect(queryOrNull('[aria-label^="View agent"]')).toBeNull();
    expect(text(mounted)).toContain("Anonymous");
  });
});

/**
 * The stretched link is a sibling of the card's controls, so only stacking
 * keeps a click on them off the link underneath. jsdom has no layout, so the
 * stacking context is the contract these assert.
 */
describe("ResultCard click targets above the stretched link", () => {
  it("stacks the action buttons, the author and the download menu above it", () => {
    card();
    for (const selector of [
      '[data-slot="card-action"]',
      '[aria-label^="View agent"]',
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

describe("ResultCard over an author row", () => {
  it("links the card to the agent, not to a book", () => {
    authorCard();
    const agentLinks = Array.from(document.querySelectorAll("a")).filter(
      (link) => link.getAttribute("href") === "/agents/9",
    );
    expect(agentLinks).toHaveLength(1);
    expect(agentLinks[0].getAttribute("aria-label")).toBe(
      "View Ambrose Bierce",
    );
    // The card that once sent an author to `/books/:id` must not still do so.
    expect(
      Array.from(document.querySelectorAll("a")).filter(
        (link) => link.getAttribute("href") === "/books/9",
      ),
    ).toHaveLength(0);
  });

  it("names the author once and shows the alias once, with no link", () => {
    const mounted = authorCard();
    expect(text(mounted).split("Ambrose Bierce").length - 1).toBe(1);
    expect(text(mounted).split("Sarcastic Ghost").length - 1).toBe(1);
    expect(
      mounted.querySelector('[aria-label="View agent: Sarcastic Ghost"]'),
    ).toBe(null);
  });

  it("paints the portrait 1:1 from the agent image", () => {
    authorCard({ image: "/agents/9.jpg" });
    const media = query('[data-slot="card-media"]');
    expect(classTokens(media)).toContain("aspect-square");
    const image = media.querySelector<HTMLImageElement>("img");
    expect(image?.getAttribute("src")).toBe("/agents/9.jpg");
    expect(image?.getAttribute("alt")).toBe("Ambrose Bierce");
    expect(image?.getAttribute("loading")).toBe("lazy");
  });

  it("falls back to a labelled square box when the agent has no image", () => {
    const mounted = authorCard({ image: null });
    expect(document.querySelector("img")).toBeNull();
    const media = mounted.querySelector('[data-slot="card-media"]');
    expect(classTokens(media as Element)).toContain("aspect-square");
    expect(
      text(
        mounted.querySelector(
          '[data-slot="card-media-placeholder"]',
        ) as Element,
      ),
    ).toBe("No portrait");
  });

  it("renders the bio in the description slot", () => {
    const mounted = authorCard({ bio: "A writer ofmacabre tales." });
    expect(text(mounted)).toContain("A writer ofmacabre tales.");
  });

  it("drops the description slot when the agent has no bio", () => {
    const mounted = authorCard({ bio: null });
    expect(text(mounted)).not.toContain("An American soldier");
  });

  it("has no badges, no tags, no domain and no download menu", () => {
    const mounted = authorCard({ bio: null });
    expect(tags()).toEqual([]);
    expect(queryOrNull('[data-slot="dropdown-menu-trigger"]')).toBeNull();
    expect(queryOrNull('[data-slot="card-footer"]')).toBeNull();
    expect(text(mounted)).not.toContain("No formats available");
    expect(text(mounted)).not.toContain("AMBIERCE");
  });

  it("offers a follow action instead of a favourite", () => {
    authorCard();
    expect(queryOrNull('button[aria-label="Favourite"]')).toBeNull();
    const follow = query('button[aria-label="Follow Ambrose Bierce"]');
    expect(follow.getAttribute("aria-pressed")).toBe("false");
    // Above the stretched link, or the toggle would never be clickable.
    expect(classTokens(follow)).toContain("relative");
    expect(classTokens(follow)).toContain("z-10");
  });

  it("toggles follow locally and copies the agent link", async () => {
    const writeText = stubClipboard();
    authorCard();
    click(query('button[aria-label="Follow Ambrose Bierce"]'));
    expect(
      queryOrNull('button[aria-label="Unfollow Ambrose Bierce"]')?.getAttribute(
        "aria-pressed",
      ),
    ).toBe("true");
    click(query('button[aria-label="Copy link"]'));
    await act(async () => {});
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/agents/9`,
    );
  });

  it("keeps the copy-link button on a book, pointed at the book", async () => {
    const writeText = stubClipboard();
    card();
    click(query('button[aria-label="Copy link"]'));
    await act(async () => {});
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/books/42`,
    );
  });
});

describe("ResultCard media", () => {
  it("keeps a book cover at 1:1.6", () => {
    card();
    expect(classTokens(query('[data-slot="card-media"]'))).toContain(
      "aspect-[1/1.6]",
    );
  });

  it("falls back to a labelled box when the book has no cover", () => {
    card();
    expect(document.querySelector("img")).toBeNull();
    expect(text(query('[data-slot="card-media-placeholder"]'))).toBe(
      "No cover",
    );
  });
});
