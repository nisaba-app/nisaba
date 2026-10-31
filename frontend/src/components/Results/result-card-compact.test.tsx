// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ResultCardCompact } from "./result-card-compact";
import type { Agent, Book } from "@ft/shared";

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

/** An author row as `/search?category=Authors` hands it over. */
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

function mount(element: React.ReactElement): HTMLElement {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(element));
  if (!container) throw new Error("the card is not mounted");
  return container;
}

/** Mounts one compact card and hands back the container the tests query. */
function compact(overrides: Partial<Book> = {}): HTMLElement {
  return mount(<ResultCardCompact item={makeBook(overrides)} />);
}

/** Mounts one compact card over an agent row. */
function compactAgent(overrides: Partial<Agent> = {}): HTMLElement {
  return mount(<ResultCardCompact item={makeAgent(overrides)} />);
}

function query(selector: string): Element {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`no element matching ${selector}`);
  return element;
}

function queryOrNull(selector: string): Element | null {
  return document.querySelector(selector);
}

function hrefOf(label: string): string | null {
  const link = document.querySelector(`[aria-label="${label}"]`);
  if (!link) throw new Error(`no link labelled ${label}`);
  return link.getAttribute("href");
}

function classTokens(element: Element): string[] {
  return (element.getAttribute("class") ?? "").split(/\s+/);
}

async function click(target: Element) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  await act(async () => {
    target.dispatchEvent(event);
  });
}

function text(node: ParentNode): string {
  return node.textContent ?? "";
}

/** How many times `needle` shows up in what the card actually reads out. */
function occurrences(node: ParentNode, needle: string): number {
  return text(node).split(needle).length - 1;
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

describe("ResultCardCompact content", () => {
  it("keeps the cover, the title, the author and the download menu", () => {
    const mounted = compact();
    expect(text(mounted)).toContain("The King in Yellow");
    expect(text(mounted)).toContain("Robert W. Chambers");
    expect(document.querySelector('[data-slot="card"]')).not.toBeNull();
    expect(
      document.querySelector('[data-slot="dropdown-menu-trigger"]'),
    ).not.toBeNull();
  });

  it("drops the description, the domain and the badges", () => {
    const mounted = compact({ langCode: "zz", discussionCount: 4242 });
    expect(text(mounted)).not.toContain("A book of short stories.");
    expect(text(mounted)).not.toContain("Fiction & Novels");
    // `langCode` uppercased, and the raw discussion count.
    expect(text(mounted)).not.toContain("ZZ");
    expect(text(mounted)).not.toContain("4242");
  });

  it("drops the genre and topic tag pills", () => {
    compact({ genre: ["Fantasy", "Horror"], topics: ["Chess"] });
    expect(document.querySelectorAll('a[aria-label^="Search "]')).toHaveLength(
      0,
    );
  });

  it("drops the favourite and copy-link buttons", () => {
    compact();
    expect(queryOrNull('button[aria-label="Favourite"]')).toBeNull();
    expect(queryOrNull('button[aria-label="Copy link"]')).toBeNull();
    expect(queryOrNull('[data-slot="card-action"]')).toBeNull();
  });
});

describe("ResultCardCompact links", () => {
  it("keeps exactly one link to the book, stretched over the card", () => {
    compact();
    const bookLinks = Array.from(document.querySelectorAll("a")).filter(
      (link) => link.getAttribute("href") === "/books/42",
    );
    expect(bookLinks).toHaveLength(1);
    expect(bookLinks[0].getAttribute("aria-label")).toBe(
      "View The King in Yellow",
    );
    expect(classTokens(bookLinks[0])).toContain("absolute");
    expect(classTokens(bookLinks[0])).toContain("inset-0");
  });

  it("paints the stretched link last, so controls stay above it", () => {
    compact();
    const card = query('[data-slot="card"]');
    const last = card.lastElementChild;
    expect(last?.tagName).toBe("A");
    expect(last?.getAttribute("href")).toBe("/books/42");
  });

  it("nests no anchors", () => {
    compact({ topics: ["Chess"] });
    expect(document.querySelectorAll("a a")).toHaveLength(0);
  });

  it("still links the author to the agent", () => {
    compact();
    expect(hrefOf("View agent: Robert W. Chambers")).toBe("/agents/7");
  });

  it("renders the author as plain text when there is no agent to route to", () => {
    const mounted = compact({
      contributors: [{ author: "Anonymous", role: "author" }],
    });
    expect(queryOrNull('[aria-label^="View agent"]')).toBeNull();
    expect(text(mounted)).toContain("Anonymous");
  });
});

describe("ResultCardCompact click targets above the stretched link", () => {
  it("stacks the author and the download menu above it", () => {
    compact();
    for (const selector of [
      '[aria-label^="View agent"]',
      '[data-slot="dropdown-menu-trigger"]',
    ]) {
      expect(classTokens(query(selector))).toContain("relative");
      expect(classTokens(query(selector))).toContain("z-10");
    }
  });

  it("positions the card as the stretched link's containing block", () => {
    compact();
    expect(classTokens(query('[data-slot="card"]'))).toContain("relative");
  });
});

describe("ResultCardCompact download menu", () => {
  it("offers a disabled item when the book has no formats", async () => {
    compact({ formats: [] });
    await click(query('[data-slot="dropdown-menu-trigger"]'));
    const items = Array.from(
      document.querySelectorAll(
        '[data-slot="dropdown-menu-content"] [data-slot="dropdown-menu-item"]',
      ),
    );
    expect(items).toHaveLength(1);
    expect(items[0].hasAttribute("data-disabled")).toBe(true);
    expect(items[0].getAttribute("aria-disabled")).toBe("true");
    expect(text(items[0])).toBe("No formats available");
    expect(
      document.querySelectorAll('[data-slot="dropdown-menu-content"] a'),
    ).toHaveLength(0);
  });

  it("links one download item per format", async () => {
    compact({
      formats: [
        { mimeType: "application/pdf", fileUrl: "/files/42.pdf" },
        { mimeType: "text/plain", fileUrl: "/files/42.txt" },
      ],
    });
    await click(query('[data-slot="dropdown-menu-trigger"]'));
    const items = Array.from(
      document.querySelectorAll(
        '[data-slot="dropdown-menu-content"] [data-slot="dropdown-menu-item"]',
      ),
    );
    expect(items).toHaveLength(2);
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(
        '[data-slot="dropdown-menu-content"] a',
      ),
    );
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/files/42.pdf",
      "/files/42.txt",
    ]);
    for (const link of links) {
      expect(link.hasAttribute("download")).toBe(true);
      // The anchor *is* the menu item: it carries the menu role plus keyboard
      // activation, and no Radix-only props leak onto the DOM element.
      expect(link.getAttribute("role")).toBe("menuitem");
      expect(link.hasAttribute("asChild")).toBe(false);
      expect(link.closest('[data-slot="dropdown-menu-item"]')).toBe(link);
    }
  });

  it("keeps an accessible name on the icon-only trigger", () => {
    compact();
    const trigger = query('[data-slot="dropdown-menu-trigger"]');
    expect(trigger.getAttribute("aria-label")).toBe(
      "Download The King in Yellow",
    );
    // Icons only: no visible label inside the trigger.
    expect(text(trigger).trim()).toBe("");
  });
});

describe("ResultCardCompact cover", () => {
  it("falls back to the title initial when no cover URL is present", () => {
    const mounted = compact({
      smCoverImageUrl: null,
      mdCoverImageUrl: null,
      lgCoverImageUrl: null,
    });
    expect(document.querySelector("img")).toBeNull();
    const placeholder = mounted.querySelector(
      '[data-slot="card-media-placeholder"]',
    );
    expect(placeholder).not.toBeNull();
    expect(text(placeholder as Element)).toBe("T");
  });

  it("prefers the smallest cover the adapter hands back", () => {
    compact({
      smCoverImageUrl: "/covers/42-sm.jpg",
      mdCoverImageUrl: "/covers/42-md.jpg",
      lgCoverImageUrl: "/covers/42-lg.jpg",
    });
    const image = document.querySelector<HTMLImageElement>("img");
    expect(image?.getAttribute("src")).toBe("/covers/42-sm.jpg");
    expect(image?.getAttribute("loading")).toBe("lazy");
    expect(image?.getAttribute("alt")).toBe("The King in Yellow");
  });

  it("falls through to the large cover when the others are missing", () => {
    compact({
      smCoverImageUrl: null,
      mdCoverImageUrl: null,
      lgCoverImageUrl: "/covers/42-lg.jpg",
    });
    expect(
      document.querySelector<HTMLImageElement>("img")?.getAttribute("src"),
    ).toBe("/covers/42-lg.jpg");
  });

  it("keeps a book cover at 1:1.6", () => {
    compact();
    expect(classTokens(query('[data-slot="card-media"]'))).toContain(
      "aspect-[1/1.6]",
    );
  });
});

describe("ResultCardCompact over an agent row", () => {
  it("names the agent and its alias once each", () => {
    const mounted = compactAgent();
    // The name is the title and the alias is the secondary line. Neither may
    // also stand in for the other, which is what an agent-as-book would do.
    expect(occurrences(mounted, "Ambrose Bierce")).toBe(1);
    expect(occurrences(mounted, "Sarcastic Ghost")).toBe(1);
  });

  it("stretches a single link to the agent over the card", () => {
    compactAgent();
    const agentLinks = Array.from(document.querySelectorAll("a")).filter(
      (link) => link.getAttribute("href") === "/agents/9",
    );
    expect(agentLinks).toHaveLength(1);
    expect(agentLinks[0].getAttribute("aria-label")).toBe(
      "View Ambrose Bierce",
    );
    // Never a book URL: the agent id is not a book id.
    expect(
      Array.from(document.querySelectorAll("a")).filter(
        (link) => link.getAttribute("href") === "/books/9",
      ),
    ).toHaveLength(0);
  });

  it("paints the portrait 1:1 and falls back to the name initial", () => {
    const mounted = compactAgent();
    const media = mounted.querySelector('[data-slot="card-media"]');
    expect(classTokens(media as Element)).toContain("aspect-square");
    expect(classTokens(media as Element)).not.toContain("aspect-[1/1.6]");
    expect(
      text(
        mounted.querySelector(
          '[data-slot="card-media-placeholder"]',
        ) as Element,
      ),
    ).toBe("A");
  });

  it("uses the agent image as the portrait", () => {
    compactAgent({ image: "/agents/9.jpg" });
    const image = document.querySelector<HTMLImageElement>("img");
    expect(image?.getAttribute("src")).toBe("/agents/9.jpg");
    expect(image?.getAttribute("alt")).toBe("Ambrose Bierce");
  });

  it("drops the download menu and offers a follow action instead", async () => {
    compactAgent();
    expect(queryOrNull('[data-slot="dropdown-menu-trigger"]')).toBeNull();
    const follow = query('button[aria-label="Follow Ambrose Bierce"]');
    expect(follow.getAttribute("aria-pressed")).toBe("false");
    // Full width, the way the download menu filled this slot, and labelled.
    expect(classTokens(follow)).toContain("w-full");
    expect(text(follow).trim()).toBe("Follow");
    expect(classTokens(follow)).toContain("z-10");

    await click(follow);
    const unfollow = query('button[aria-label="Unfollow Ambrose Bierce"]');
    expect(unfollow.getAttribute("aria-pressed")).toBe("true");
    expect(text(unfollow).trim()).toBe("Following");
  });
});
