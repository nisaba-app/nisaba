// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Command } from "@/components/ui/command";
import type { Agent, Book } from "@/types";
import type { SearchResults } from "./filter-types";
import type { SearchCategory } from "./request-params";
import { ResultRenderer } from "./result-renderer";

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
} as unknown as SearchResults["data"]["users"][number];

function view(category: SearchCategory, rows: Partial<SearchResults["data"]>) {
  return (
    <Command>
      <ResultRenderer
        status={{
          loading: false,
          results: {
            data: { books: [], agents: [], users: [], ...rows },
            meta: { books: null, agents: null, users: null },
          },
          category,
        }}
        selection={{
          currentArgs: {
            query: "dune",
            category,
            order: "Relevance",
            domainValues: [],
            genreValues: [],
            topicValues: [],
          },
          onSelect: vi.fn(),
          onDismiss: vi.fn(),
        }}
      />
    </Command>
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
  it("renders grouped results and filters by category", () => {
    const rows = { books: [book], agents: [agent], users: [user] };
    const { rerender } = render(view("All", rows));

    expect(screen.getByText("Books")).toBeInTheDocument();
    expect(screen.getByText("Authors")).toBeInTheDocument();
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("Dune")).toBeInTheDocument();
    expect(screen.getAllByText("Frank Herbert").length).toBeGreaterThan(0);
    expect(screen.getAllByText("A Reader").length).toBeGreaterThan(0);

    rerender(view("Books", rows));

    expect(screen.queryByText("Authors")).toBeNull();
    expect(screen.queryByText("Users")).toBeNull();
    expect(screen.getByText("Dune")).toBeInTheDocument();
  });

  it("uses cached media endpoints and falls back on image errors", () => {
    render(
      view("All", {
        books: [
          {
            ...book,
            externalCoverUrl: "https://example.com/covers/1.jpg",
          } as Book,
        ],
        agents: [
          {
            ...agent,
            image: "https://example.com/agents/2.jpg",
          } as Agent,
        ],
      }),
    );

    expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute(
      "src",
      "/api/books/1/cover",
    );

    const portrait = screen.getByRole("img", { name: "Frank Herbert" });
    expect(portrait).toHaveAttribute("src", "/api/agents/2/image");

    fireEvent.error(portrait);

    expect(screen.queryByRole("img", { name: "Frank Herbert" })).toBeNull();
    expect(screen.getByText("F")).toBeInTheDocument();
  });
});
