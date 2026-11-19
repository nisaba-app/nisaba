// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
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
  role: "member",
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

const act = React.act;

let root: Root | null = null;
let container: HTMLElement | null = null;

function mount(category: SearchCategory, rows: Partial<SearchResults["data"]>) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root?.render(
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
    ),
  );
}

function headers(): string[] {
  return Array.from(
    container?.querySelectorAll("button[aria-expanded]") ?? [],
  ).map((button) => button.textContent ?? "");
}

beforeEach(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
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

afterEach(async () => {
  await act(async () => root?.unmount());
  vi.unstubAllGlobals();
  root = null;
  container?.remove();
  container = null;
});

describe("ResultRenderer groups", () => {
  it("shows one group per non-empty bucket for All", () => {
    mount("All", { books: [book], agents: [agent], users: [user] });

    expect(headers()).toEqual(["Books", "Authors", "Users"]);
    expect(container?.textContent).toContain("Dune");
    expect(container?.textContent).toContain("Frank Herbert");
    expect(container?.textContent).toContain("A Reader");
  });

  it("shows only the selected category's group", () => {
    mount("Books", { books: [book], agents: [agent], users: [user] });

    expect(headers()).toEqual(["Books"]);
    expect(container?.textContent).toContain("Dune");
    expect(container?.textContent).not.toContain("A Reader");
  });

  it("collapses one group without affecting another", () => {
    mount("All", { books: [book], agents: [agent], users: [] });

    const booksHeader = container?.querySelector("button[aria-expanded]");
    expect(booksHeader).not.toBeNull();
    act(() => {
      booksHeader?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });

    expect(headers()).toEqual(["Books", "Authors"]);
    expect(container?.textContent).not.toContain("Dune");
    expect(container?.textContent).toContain("Frank Herbert");
  });
});
