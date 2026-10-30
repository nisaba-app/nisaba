// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FavouriteButton } from "./favourite-button";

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

function mount(element: React.ReactElement): HTMLElement {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(element));
  if (!container) throw new Error("the button is not mounted");
  return container;
}

function button(mounted: HTMLElement): HTMLButtonElement {
  const element = mounted.querySelector("button");
  if (!element) throw new Error("no button rendered");
  return element;
}

function click(target: Element) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  act(() => {
    target.dispatchEvent(event);
  });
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

describe("FavouriteButton labelled", () => {
  it("renders an icon and the add-to-favourites text", () => {
    const mounted = mount(
      <FavouriteButton bookId={42} name="The King in Yellow" labeled />,
    );

    const favourite = button(mounted);
    expect(favourite.textContent).toContain("Add to favourites");
    expect(favourite.querySelector("svg")).not.toBeNull();
    expect(favourite.getAttribute("aria-pressed")).toBe("false");
  });

  it("starts filled when the book is already favourited", () => {
    const mounted = mount(
      <FavouriteButton
        bookId={42}
        name="The King in Yellow"
        initialFavourited
        labeled
      />,
    );

    const favourite = button(mounted);
    expect(favourite.textContent).toContain("In favourites");
    expect(favourite.getAttribute("aria-pressed")).toBe("true");
  });

  it("saves the book and switches the label", async () => {
    mocks.session = { user: { id: "user-1" } };
    mocks.createFavourite.mockResolvedValue({ error: null });
    const mounted = mount(
      <FavouriteButton bookId={42} name="The King in Yellow" labeled />,
    );

    click(button(mounted));
    await act(async () => {});

    expect(mocks.createFavourite).toHaveBeenCalledWith(42);
    const favourite = button(mounted);
    expect(favourite.textContent).toContain("In favourites");
    expect(favourite.getAttribute("aria-pressed")).toBe("true");
  });

  it("warns instead of saving when logged out", async () => {
    const mounted = mount(
      <FavouriteButton bookId={42} name="The King in Yellow" labeled />,
    );

    click(button(mounted));
    await act(async () => {});

    expect(mocks.createFavourite).not.toHaveBeenCalled();
    expect(mocks.toastAdd).toHaveBeenCalledWith({
      type: "warning",
      title: "Log in required",
      description: "You need to be logged in to save your favourite books",
    });
  });
});
