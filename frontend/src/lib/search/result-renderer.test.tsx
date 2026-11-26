// @vitest-environment jsdom
import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Command } from "../../components/ui/command";
import type { Agent, Book, User } from "@/types";
import type { SearchResults } from "./filter-types";
import type { SearchCategory } from "./request-params";
import { ResultRenderer } from "./result-renderer";
import type { SearchArgs } from "./search-args";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const book = {
  id: 1,
  title: "Dune",
  contributors: [{ author: "Frank Herbert" }],
} as unknown as Book;

const agent = {
  id: 2,
  name: "Frank Herbert",
  aliases: [],
} as unknown as Agent;

const user = {
  id: "u1",
  name: "reader",
  fullName: "A Reader",
  role: "user",
} as unknown as User;

const admin = {
  ...user,
  id: "u2",
  name: "editor",
  fullName: "An Admin",
  role: "admin",
} as unknown as User;

function resultsWith(rows: Partial<SearchResults["data"]>): SearchResults {
  return {
    data: { books: [], agents: [], users: [], ...rows },
    meta: { books: null, agents: null, users: null },
  };
}

const baseArgs: SearchArgs = {
  query: "dune",
  category: "All",
  order: "Relevance",
  domainValues: [],
  genreValues: [],
  topicValues: [],
};

function renderRenderer(
  category: SearchCategory,
  rows: Partial<SearchResults["data"]>,
) {
  return render(
    <Command>
      <ResultRenderer
        status={{
          loading: false,
          results: resultsWith(rows),
          category,
        }}
        selection={{
          currentArgs: { ...baseArgs, category },
          onSelect: vi.fn(),
          onDismiss: vi.fn(),
        }}
      />
    </Command>,
  );
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ResultRenderer", () => {
  it("renders groups and items for all non-empty categories", () => {
    const { container } = renderRenderer("All", {
      books: [book],
      agents: [agent],
      users: [user],
    });

    expect(container.textContent).toContain("Books");
    expect(container.textContent).toContain("Authors");
    expect(container.textContent).toContain("Users");
    expect(container.textContent).toContain("Dune");
    expect(container.textContent).toContain("Frank Herbert");
    expect(container.textContent).toContain("A Reader");
    expect(
      container.querySelector('a[href*="/search"]')?.textContent,
    ).toContain("View all results");
  });

  it("renders only the selected category", () => {
    const { container } = renderRenderer("Books", {
      books: [book],
      agents: [agent],
      users: [user],
    });

    expect(container.textContent).toContain("Books");
    expect(container.textContent).toContain("Dune");
    expect(container.textContent).not.toContain("Authors");
    expect(container.textContent).not.toContain("Users");
    expect(container.textContent).not.toContain("A Reader");
  });

  it("loads book covers directly from their source URL", () => {
    const cover = "/api/books/1/cover";
    const { container } = renderRenderer("Books", {
      books: [{ ...book, localCoverPath: cover }],
    });

    const image = container.querySelector('img[alt="Dune"]');
    expect(image?.getAttribute("src")).toBe(cover);
  });

  it("shows an admin badge only for admin users", () => {
    const { container } = renderRenderer("Users", { users: [user, admin] });

    expect(container.textContent).toContain("A Reader");
    expect(container.textContent).toContain("An Admin");

    const badges = Array.from(
      container.querySelectorAll('[data-slot="badge"]'),
    );
    expect(badges).toHaveLength(1);
    expect(badges[0]?.textContent).toContain("admin");
  });

  it("fills each command item with its row and no hover styling", () => {
    const { container } = renderRenderer("All", {
      books: [book],
      agents: [agent],
      users: [user],
    });

    const links = Array.from(
      container.querySelectorAll(
        'a[href^="/books/"], a[href^="/agents/"], a[href^="/users/"]',
      ),
    );
    expect(links).toHaveLength(3);

    for (const link of links) {
      const item = link.closest('[data-slot="command-item"]');
      expect(link.className).toContain("w-full");
      expect(item?.className).toContain("p-0");
      expect(item?.className).not.toMatch(/(^|\s)hover:bg-muted/);
      const row = item?.querySelector('[data-slot="item"]')?.className ?? "";
      expect(row).not.toMatch(/(^|\s)hover:bg-muted/);
    }
  });
});
