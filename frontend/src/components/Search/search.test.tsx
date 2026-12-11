// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BookSearch } from "./search";
import { SearchProvider } from "./search-store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/fetch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/fetch")>()),
  fetchSearch: vi.fn(),
}));

const act = React.act;

let root: Root | null = null;
let container: HTMLElement | null = null;

function mount() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root?.render(
      <SearchProvider>
        <BookSearch />
      </SearchProvider>,
    ),
  );
}

function combobox(): HTMLInputElement {
  const input = container?.querySelector<HTMLInputElement>(
    "[data-search-input]",
  );
  if (!input) throw new Error("search input is not mounted");
  return input;
}

/**
 * cmdk hardcodes `aria-expanded="true"` and an `aria-controls` id on its
 * input, so the referenced element has to exist in every dropdown state.
 */
function expectControlledListToExist() {
  const input = combobox();
  expect(input.getAttribute("role")).toBe("combobox");
  expect(input.getAttribute("aria-expanded")).toBe("true");

  const controlledId = input.getAttribute("aria-controls");
  expect(controlledId).toBeTruthy();
  const controlled = document.getElementById(controlledId as string);
  expect(controlled).not.toBeNull();
  expect(controlled?.getAttribute("cmdk-list")).toBe("");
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

describe("search combobox ARIA", () => {
  it("points aria-controls at a real list while the dropdown is closed", () => {
    mount();
    expectControlledListToExist();
  });

  it("keeps aria-controls valid with the filter panel open and no results", () => {
    mount();
    const toggle = container?.querySelector<HTMLButtonElement>(
      '[aria-label="Toggle filter panel"]',
    );
    expect(toggle).not.toBeNull();
    act(() => {
      toggle?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });

    expect(
      container?.querySelector('[data-testid="search-dropdown"]'),
    ).not.toBeNull();
    expectControlledListToExist();
  });
});

describe("search dismissal", () => {
  it("closes the results on Escape without clearing the query", () => {
    mount();
    const input = combobox();

    fireEvent.change(input, { target: { value: "dune" } });
    expect(
      container?.querySelector('[data-testid="search-dropdown"]'),
    ).not.toBeNull();

    fireEvent.keyDown(input, { key: "Escape" });

    expect(
      container?.querySelector('[data-testid="search-dropdown"]'),
    ).toBeNull();
    expect(combobox().value).toBe("dune");
  });
});
