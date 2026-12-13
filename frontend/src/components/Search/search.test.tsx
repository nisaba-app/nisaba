// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BookSearch } from "./search";
import { SEARCH_INPUT_SELECTOR, SearchProvider } from "./search-store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/fetch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/fetch")>()),
  fetchSearch: vi.fn(),
}));

function mount() {
  render(
    <SearchProvider>
      <BookSearch />
    </SearchProvider>,
  );
}

// The open filter panel adds its own comboboxes, so the search input is
// picked out by the app's own selector constant.
function combobox(): HTMLElement {
  const input = document.querySelector<HTMLElement>(SEARCH_INPUT_SELECTOR);
  if (!input) throw new Error("search input is not mounted");
  return input;
}

/**
 * cmdk hardcodes `aria-expanded="true"` and an `aria-controls` id on its
 * input, so the referenced element has to exist in every dropdown state.
 */
function expectControlledListToExist() {
  const input = combobox();
  expect(input).toHaveAttribute("aria-expanded", "true");

  const controlledId = input.getAttribute("aria-controls");
  expect(controlledId).toBeTruthy();
  const controlled = document.getElementById(controlledId as string);
  expect(controlled).toHaveAttribute("cmdk-list", "");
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

describe("search combobox ARIA", () => {
  it("points aria-controls at a real list while the dropdown is closed", () => {
    mount();
    expectControlledListToExist();
  });

  it("keeps aria-controls valid with the filter panel open and no results", async () => {
    const user = userEvent.setup();
    mount();

    await user.click(
      screen.getByRole("button", { name: "Toggle filter panel" }),
    );

    expect(screen.getByTestId("search-dropdown")).toBeInTheDocument();
    expectControlledListToExist();
  });
});

describe("search dismissal", () => {
  it("closes the results on Escape without clearing the query", () => {
    mount();
    const input = combobox();

    fireEvent.change(input, { target: { value: "dune" } });
    expect(screen.getByTestId("search-dropdown")).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Escape" });

    expect(screen.queryByTestId("search-dropdown")).not.toBeInTheDocument();
    expect(input).toHaveValue("dune");
  });
});
