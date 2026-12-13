// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FavouriteButton } from "./favourite-button";

const mocks = vi.hoisted(() => ({
  session: null as null | { user: { id: string } },
  createFavourite: vi.fn(),
  deleteFavourite: vi.fn(),
  toastAdd: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: mocks.session, isPending: false }),
  },
}));

vi.mock("@/lib/fetch/favourite", () => ({
  createFavourite: mocks.createFavourite,
  deleteFavourite: mocks.deleteFavourite,
}));

vi.mock("@/components/ui/toast", () => ({
  toast: { add: mocks.toastAdd },
}));

beforeEach(() => {
  mocks.session = null;
  mocks.createFavourite.mockReset();
  mocks.deleteFavourite.mockReset();
  mocks.toastAdd.mockReset();
});

afterEach(cleanup);

describe("FavouriteButton labelled", () => {
  it("renders an icon and the add-to-favourites text", () => {
    render(<FavouriteButton bookId={42} name="The King in Yellow" labeled />);

    const favourite = screen.getByRole("button", {
      name: "Favourite The King in Yellow",
    });
    expect(favourite).toHaveTextContent("Add to favourites");
    expect(favourite.querySelector("svg")).not.toBeNull();
    expect(favourite).toHaveAttribute("aria-pressed", "false");
  });

  it("starts filled when the book is already favourited", () => {
    render(
      <FavouriteButton
        bookId={42}
        name="The King in Yellow"
        initialFavourited
        labeled
      />,
    );

    const favourite = screen.getByRole("button", {
      name: "Unfavourite The King in Yellow",
    });
    expect(favourite).toHaveTextContent("In favourites");
    expect(favourite).toHaveAttribute("aria-pressed", "true");
  });

  it("saves the book and switches the label", async () => {
    const user = userEvent.setup();
    mocks.session = { user: { id: "user-1" } };
    mocks.createFavourite.mockResolvedValue({ error: null });
    render(<FavouriteButton bookId={42} name="The King in Yellow" labeled />);

    await user.click(
      screen.getByRole("button", { name: "Favourite The King in Yellow" }),
    );

    expect(mocks.createFavourite).toHaveBeenCalledWith(42);
    expect(
      screen.getByRole("button", { name: "Unfavourite The King in Yellow" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Unfavourite The King in Yellow" }),
    ).toHaveTextContent("In favourites");
  });

  it("warns instead of saving when logged out", async () => {
    const user = userEvent.setup();
    render(<FavouriteButton bookId={42} name="The King in Yellow" labeled />);

    await user.click(
      screen.getByRole("button", { name: "Favourite The King in Yellow" }),
    );

    expect(mocks.createFavourite).not.toHaveBeenCalled();
    expect(mocks.toastAdd).toHaveBeenCalledWith({
      type: "warning",
      title: "Log in required",
      description: "You need to be logged in to save your favourite books",
    });
  });
});
