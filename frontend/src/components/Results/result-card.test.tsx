// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ResultCard } from "./result-card";
import type { Agent, Book } from "@/types";

const mocks = vi.hoisted(() => ({
  session: null as null | { user: { id: string } },
  sessionPending: false,
  createFavourite: vi.fn(),
  deleteFavourite: vi.fn(),
  toastAdd: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({
      data: mocks.session,
      isPending: mocks.sessionPending,
    }),
  },
}));

vi.mock("@/lib/fetch/favourite", () => ({
  createFavourite: mocks.createFavourite,
  deleteFavourite: mocks.deleteFavourite,
}));

vi.mock("@/components/ui/toast", () => ({
  toast: { add: mocks.toastAdd },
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
    localCoverPath: null,
    externalCoverUrl: null,
    licenseStatement: "Public domain",
    ratingTotal: 25,
    ratingCount: 5,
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
    updatedAt: new Date(0),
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

function query<T extends Element>(selector: string): T {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`no element matching ${selector}`);
  return element as T;
}

function click(target: Element) {
  act(() => {
    target.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  });
}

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
  mocks.session = null;
  mocks.sessionPending = false;
  mocks.createFavourite.mockReset();
  mocks.deleteFavourite.mockReset();
  mocks.toastAdd.mockReset();
});

afterEach(async () => {
  await act(async () => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe("ResultCard", () => {
  it("renders a book with its main link, author, tags, and epub download", () => {
    const mounted = mount(
      <ResultCard
        item={makeBook({
          formats: [
            { mimeType: "application/pdf", fileUrl: "/files/42.pdf" },
            { mimeType: "application/epub+zip", fileUrl: "/files/42.epub" },
          ],
        })}
      />,
    );

    expect(mounted.textContent).toContain("The King in Yellow");
    expect(mounted.textContent).toContain("Robert W. Chambers");

    const bookLink = query<HTMLAnchorElement>(
      'a[aria-label="View The King in Yellow"]',
    );
    expect(bookLink.getAttribute("href")).toBe("/books/42");

    expect(
      query<HTMLAnchorElement>(
        'a[aria-label="View agent: Robert W. Chambers"]',
      ).getAttribute("href"),
    ).toBe("/agents/7");

    expect(
      query<HTMLAnchorElement>(
        'a[aria-label="Search genre Fantasy"]',
      ).getAttribute("href"),
    ).toBe("/search?category=Books&genre=Fantasy");

    const download = query<HTMLAnchorElement>('[data-slot="download-button"]');
    expect(download.getAttribute("href")).toBe("/files/42.epub");
    expect(download.hasAttribute("download")).toBe(true);
  });

  it("disables download when no epub is available", () => {
    mount(
      <ResultCard
        item={makeBook({
          formats: [{ mimeType: "application/pdf", fileUrl: "/files/42.pdf" }],
        })}
      />,
    );

    const button = query<HTMLButtonElement>('[data-slot="download-button"]');
    expect(button.tagName).toBe("BUTTON");
    expect(button.disabled).toBe(true);
  });

  it("renders an author card with agent link, portrait fallback, and no book actions", () => {
    const mounted = mount(<ResultCard item={makeAgent()} />);

    expect(mounted.textContent).toContain("Ambrose Bierce");
    expect(mounted.textContent).toContain("Sarcastic Ghost");
    expect(mounted.textContent).toContain(
      "An American soldier, poet and satirist.",
    );

    expect(
      query<HTMLAnchorElement>(
        'a[aria-label="View Ambrose Bierce"]',
      ).getAttribute("href"),
    ).toBe("/agents/9");

    expect(query('[data-slot="card-media-placeholder"]').textContent).toBe(
      "No portrait",
    );
    expect(document.querySelector('[data-slot="download-button"]')).toBeNull();
    expect(document.querySelector('[data-slot="card-footer"]')).toBeNull();
    expect(
      document.querySelector(
        'button[aria-label="Favourite The King in Yellow"]',
      ),
    ).toBeNull();
  });

  it("copies the card link", async () => {
    const writeText = stubClipboard();
    mount(<ResultCard item={makeBook()} />);

    click(query('button[aria-label="Copy link"]'));
    await act(async () => {});

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/books/42`,
    );
  });

  it("requires login before favouriting", async () => {
    mount(<ResultCard item={makeBook()} />);

    click(query('button[aria-label="Favourite The King in Yellow"]'));
    await act(async () => {});

    expect(mocks.createFavourite).not.toHaveBeenCalled();
    expect(mocks.toastAdd).toHaveBeenCalledWith({
      type: "warning",
      title: "Log in required",
      description: "You need to be logged in to save your favourite books",
    });
  });

  it("saves and removes a favourite for a logged-in user", async () => {
    mocks.session = { user: { id: "user-1" } };
    mocks.createFavourite.mockResolvedValue({ error: null });
    mocks.deleteFavourite.mockResolvedValue({ error: null });

    mount(<ResultCard item={makeBook()} />);

    click(query('button[aria-label="Favourite The King in Yellow"]'));
    await act(async () => {});
    expect(mocks.createFavourite).toHaveBeenCalledWith(42);
    expect(
      query('button[aria-label="Unfavourite The King in Yellow"]').getAttribute(
        "aria-pressed",
      ),
    ).toBe("true");

    click(query('button[aria-label="Unfavourite The King in Yellow"]'));
    await act(async () => {});
    expect(mocks.deleteFavourite).toHaveBeenCalledWith(42);
    expect(
      query('button[aria-label="Favourite The King in Yellow"]').getAttribute(
        "aria-pressed",
      ),
    ).toBe("false");
  });

  it("reverts and reports when favourite update fails", async () => {
    mocks.session = { user: { id: "user-1" } };
    mocks.createFavourite.mockResolvedValue({
      error: { message: "Book is no longer available" },
    });

    mount(<ResultCard item={makeBook()} />);

    click(query('button[aria-label="Favourite The King in Yellow"]'));
    await act(async () => {});

    expect(
      query('button[aria-label="Favourite The King in Yellow"]').getAttribute(
        "aria-pressed",
      ),
    ).toBe("false");
    expect(mocks.toastAdd).toHaveBeenCalledWith({
      type: "error",
      title: "Could not update favourite",
      description: "Book is no longer available",
    });
  });
});
