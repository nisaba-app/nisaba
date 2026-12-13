// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Agent, Book } from "@/types";
import { ResultCard } from "./result-card";

// Favouriting itself is covered by favourite-button.test.tsx; the card only
// needs a logged-out session so its favourite button renders inertly.
vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: null, isPending: false }),
  },
}));

const book = {
  id: 42,
  title: "The King in Yellow",
  contributors: [{ author: "Robert W. Chambers", agentId: 7 }],
  formats: [
    { mimeType: "application/pdf", fileUrl: "/files/42.pdf" },
    { mimeType: "application/epub+zip", fileUrl: "/files/42.epub" },
  ],
} as unknown as Book;

const agent = {
  id: 9,
  name: "Ambrose Bierce",
} as unknown as Agent;

afterEach(cleanup);

describe("ResultCard", () => {
  it("renders a book with its links and EPUB download", () => {
    render(<ResultCard item={book} />);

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

  it("renders an agent with its link", () => {
    render(<ResultCard item={agent} />);

    expect(
      screen.getByRole("heading", { name: "Ambrose Bierce" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View Ambrose Bierce" }),
    ).toHaveAttribute("href", "/agents/9");
  });

  it("copies the card link", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ResultCard item={book} />);
    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/books/42`,
    );
  });
});
