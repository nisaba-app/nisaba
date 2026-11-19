// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GroupToggle } from "./group-toggle";

const act = React.act;

let root: Root | null = null;
let container: HTMLElement | null = null;

function mount(element: React.ReactElement): void {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(element));
}

function buttonAt(index: number): HTMLButtonElement {
  const button = container?.querySelectorAll("button")[index];
  if (!button) throw new Error(`no toggle at index ${index}`);
  return button;
}

function panelOf(button: HTMLButtonElement): HTMLElement | null {
  const id = button.getAttribute("aria-controls");
  return id ? document.getElementById(id) : null;
}

function click(target: Element): void {
  act(() => {
    target.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  });
}

beforeEach(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  container?.remove();
  container = null;
});

describe("GroupToggle", () => {
  it("starts expanded and toggles its panel", () => {
    mount(
      <GroupToggle groupKey="Books" label="Books">
        <div>book row</div>
      </GroupToggle>,
    );

    const button = buttonAt(0);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(panelOf(button)?.textContent).toBe("book row");

    click(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(panelOf(button)?.textContent).toBe("");

    click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(panelOf(button)?.textContent).toBe("book row");
  });

  it("keeps group state independent", () => {
    mount(
      <>
        <GroupToggle groupKey="Books" label="Books">
          <div>book row</div>
        </GroupToggle>
        <GroupToggle groupKey="Authors" label="Authors">
          <div>author row</div>
        </GroupToggle>
      </>,
    );

    click(buttonAt(0));

    expect(panelOf(buttonAt(0))?.textContent).toBe("");
    expect(panelOf(buttonAt(1))?.textContent).toBe("author row");
  });
});
