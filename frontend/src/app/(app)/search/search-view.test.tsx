// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { SearchData, SearchMeta } from "@ft/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_ORDER,
  type SearchCategory,
} from "@/lib/search/request-params";
import type { SearchUrlState } from "@/lib/search/url-params";
import { SearchResultsView } from "./search-view";
import type { Agent, Book, User } from "@/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/search",
  useSearchParams: () => new URLSearchParams(),
}));

const book = {
  id: 42,
  title: "The King in Yellow",
  contributors: [{ author: "Robert W. Chambers", agentId: 7 }],
} as unknown as Book;

const agent = {
  id: 9,
  name: "Ambrose Bierce",
  aliases: ["Sarcastic Ghost"],
} as unknown as Agent;

const user = {
  id: "u1",
  name: "reader",
  fullName: "A Reader",
  role: "user",
} as unknown as User;

const STATE: SearchUrlState = {
  query: "yellow",
  category: "All",
  order: DEFAULT_ORDER,
  domainValues: [],
  genreValues: [],
  topicValues: [],
  langCodeValues: [],
};

const NO_META: SearchMeta = { books: null, agents: null, users: null };

function renderResults(
  data: Partial<SearchData<Book, Agent, User>>,
  category: SearchCategory = "All",
  meta: SearchMeta = NO_META,
) {
  render(
    <SearchResultsView
      data={{ books: [], agents: [], users: [], ...data }}
      meta={meta}
      state={{ ...STATE, category }}
    />,
  );
}

afterEach(cleanup);

describe("SearchResultsView", () => {
  it("shows every category's results", () => {
    renderResults({ books: [book], agents: [agent], users: [user] });

    expect(screen.getByRole("heading", { name: "Books" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Authors" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Users" })).toBeInTheDocument();
    // Book/agent hrefs are asserted by the card tests; the user link is
    // built here, so it is asserted here.
    expect(screen.getByRole("link", { name: /A Reader/ })).toHaveAttribute(
      "href",
      "/users/u1",
    );
  });

  it("shows only the selected category", () => {
    renderResults({ books: [book], agents: [agent], users: [user] }, "Books");

    expect(screen.getByRole("heading", { name: "Books" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Authors" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Users" }),
    ).not.toBeInTheDocument();
  });

  it("says when the search found nothing", () => {
    renderResults({});

    expect(screen.getByText("No results for “yellow”.")).toBeInTheDocument();
  });

  const pagedMeta: SearchMeta = {
    books: {
      total: 11,
      page: 1,
      pageSize: 10,
      totalPages: 2,
      hasNextPage: true,
      hasPrevPage: false,
    },
    agents: null,
    users: null,
  };

  it("paginates a single category with more than one page", () => {
    renderResults({ books: [book] }, "Books", pagedMeta);

    expect(
      screen.getByRole("navigation", { name: "pagination" }),
    ).toBeInTheDocument();
  });

  it("does not paginate the aggregate view", () => {
    renderResults({ books: [book], agents: [agent] }, "All", pagedMeta);

    expect(
      screen.queryByRole("navigation", { name: "pagination" }),
    ).not.toBeInTheDocument();
  });
});
