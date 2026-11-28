// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Agent, Book } from "@/types";
import { ResultCardCompact } from "./result-card-compact";

afterEach(cleanup);

const book = {
  id: 42,
  title: "The King in Yellow",
  contributors: [{ author: "Robert W. Chambers", agentId: 7 }],
  formats: [{ mimeType: "application/epub+zip", fileUrl: "/files/42.epub" }],
} as unknown as Book;

const agent = {
  id: 9,
  name: "Ambrose Bierce",
} as unknown as Agent;

describe("ResultCardCompact", () => {
  it("renders a book row with its links and EPUB download", () => {
    render(<ResultCardCompact item={book} />);

    expect(
      screen.getByRole("heading", { name: "The King in Yellow" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View The King in Yellow" }),
    ).toHaveAttribute("href", "/books/42");
    expect(
      screen.getByRole("link", { name: "View agent: Robert W. Chambers" }),
    ).toHaveAttribute("href", "/agents/7");

    const download = screen.getByRole("button", {
      name: "Download The King in Yellow as EPUB",
    });
    expect(download).toHaveAttribute("href", "/files/42.epub");
    expect(download).toHaveAttribute("download");
  });

  it("renders an agent row with its link", () => {
    render(<ResultCardCompact item={agent} />);

    expect(
      screen.getByRole("heading", { name: "Ambrose Bierce" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View Ambrose Bierce" }),
    ).toHaveAttribute("href", "/agents/9");
  });

  it("falls back to the title initial when the cover fails", () => {
    const { rerender } = render(<ResultCardCompact item={book} />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("T")).toBeInTheDocument();

    rerender(
      <ResultCardCompact
        item={{
          ...book,
          externalCoverUrl: "https://example.com/cover.jpg",
        }}
      />,
    );

    const cover = screen.getByRole("img", { name: "The King in Yellow" });
    expect(cover).toHaveAttribute("src", "/api/books/42/cover");

    fireEvent.error(cover);

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("T")).toBeInTheDocument();
  });
});
