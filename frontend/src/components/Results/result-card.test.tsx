// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Agent, Book } from "@/types";
import { ResultCard } from "./result-card";

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  createFavourite: vi.fn(),
  deleteFavourite: vi.fn(),
  toastAdd: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: { useSession: mocks.useSession },
}));

vi.mock("@/lib/fetch/favourite", () => ({
  createFavourite: mocks.createFavourite,
  deleteFavourite: mocks.deleteFavourite,
}));

vi.mock("@/components/ui/toast", () => ({
  toast: { add: mocks.toastAdd },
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
  aliases: ["Sarcastic Ghost"],
} as unknown as Agent;

beforeEach(() => {
  vi.resetAllMocks();
  mocks.useSession.mockReturnValue({ data: null, isPending: false });
  mocks.createFavourite.mockResolvedValue({ error: null });
  mocks.deleteFavourite.mockResolvedValue({ error: null });
});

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

  it("requires login before favouriting", async () => {
    const user = userEvent.setup();
    render(<ResultCard item={book} />);

    await user.click(
      screen.getByRole("button", { name: "Favourite The King in Yellow" }),
    );

    expect(mocks.createFavourite).not.toHaveBeenCalled();
    expect(mocks.toastAdd).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Log in required" }),
    );
  });

  it("toggles a favourite for a logged-in user", async () => {
    const user = userEvent.setup();
    mocks.useSession.mockReturnValue({
      data: { user: { id: "u1" } },
      isPending: false,
    });

    render(<ResultCard item={book} />);

    await user.click(
      screen.getByRole("button", { name: "Favourite The King in Yellow" }),
    );
    await waitFor(() => expect(mocks.createFavourite).toHaveBeenCalledWith(42));
    await waitFor(() =>
      expect(
        screen.getByRole("button", {
          name: "Unfavourite The King in Yellow",
        }),
      ).toHaveAttribute("aria-pressed", "true"),
    );

    await user.click(
      screen.getByRole("button", { name: "Unfavourite The King in Yellow" }),
    );
    await waitFor(() => expect(mocks.deleteFavourite).toHaveBeenCalledWith(42));
  });
});
