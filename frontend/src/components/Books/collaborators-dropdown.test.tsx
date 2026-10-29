// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  CollaboratorRow,
  CollaboratorsDropdown,
} from "./collaborators-dropdown";
import type { BookContributor } from "@/types";

let root: Root | null = null;
let container: HTMLElement | null = null;

const act = React.act;

const carroll: BookContributor = {
  author: "Carroll, Lewis",
  role: "author",
  agentId: 7,
};

const dodgson: BookContributor = {
  author: "Dodgson, Charles",
  role: "illustrator",
};

const anonymous: BookContributor = { author: "Anonymous", role: "" };

function mount(element: React.ReactElement): HTMLElement {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(element));
  return container;
}

function panel(contributors: BookContributor[]): HTMLElement {
  return mount(<CollaboratorsDropdown contributors={contributors} />);
}

function click(target: Element) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  act(() => {
    target.dispatchEvent(event);
  });
}

function text(node: ParentNode | null = container): string {
  return node?.textContent ?? "";
}

function button(name: string): HTMLButtonElement | null {
  return (
    (container as Element | null)?.querySelector<HTMLButtonElement>(
      `button[aria-label="${name}"]`,
    ) ?? null
  );
}

/** The collapsed control, named after the rows it would reveal. */
function collapsedControl(): HTMLButtonElement {
  const control = button("Show 1 more collaborators");
  if (!control) throw new Error("no collapsed toggle");
  return control;
}

/** The expanded control, named after the action it would perform. */
function expandedControl(): HTMLButtonElement {
  const control = button("Hide collaborators");
  if (!control) throw new Error("no expanded toggle");
  return control;
}

function classTokens(element: Element): string[] {
  return (element.getAttribute("class") ?? "").split(/\s+/);
}

beforeEach(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(async () => {
  await act(async () => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe("CollaboratorRow", () => {
  it("lays out a card row with a small avatar carrying the initials", () => {
    const mounted = mount(<CollaboratorRow contributor={carroll} />);
    const row = mounted.firstElementChild as Element | null;
    if (!row) throw new Error("the row is not mounted");
    expect(classTokens(row)).toEqual(
      expect.arrayContaining([
        "flex",
        "items-center",
        "justify-between",
        "gap-2",
        "bg-card",
        "p-4",
      ]),
    );
    const avatar = mounted.querySelector('[data-slot="avatar"]');
    expect(avatar?.getAttribute("data-size")).toBe("sm");
    expect(
      mounted.querySelector('[data-slot="avatar-fallback"]')?.textContent,
    ).toBe("CL");

    const name = mounted.querySelector("a");
    expect(classTokens(name as Element)).toEqual(
      expect.arrayContaining(["text-[15px]", "font-medium", "truncate"]),
    );
  });

  it("renders a caller-supplied trailing slot", () => {
    const mounted = mount(
      <CollaboratorRow contributor={carroll} trailing={<span>Default</span>} />,
    );
    expect(text(mounted)).toContain("Default");
  });

  it("shows the role capitalized", () => {
    const mounted = mount(<CollaboratorsDropdown contributors={[carroll]} />);
    const badge = mounted.querySelector('[data-slot="badge"]');
    expect(badge?.textContent).toBe("Author");
    expect(classTokens(badge as Element)).toEqual(
      expect.arrayContaining(["h-5.5", "text-xs"]),
    );
  });

  it("omits the role badge when the role is empty", () => {
    const mounted = mount(<CollaboratorsDropdown contributors={[anonymous]} />);
    expect(mounted.querySelector('[data-slot="badge"]')).toBeNull();
    expect(text(mounted)).toContain("Anonymous");
  });
});

describe("CollaboratorsDropdown over one contributor", () => {
  it("renders the row and no toggle", () => {
    const mounted = panel([carroll]);
    expect(text(mounted)).toContain("Carroll, Lewis");
    expect(mounted.querySelector("button")).toBeNull();
    expect(text(mounted)).not.toContain("+1");
  });
});

describe("CollaboratorsDropdown over several contributors", () => {
  it("starts collapsed on the first contributor with a named +N toggle", () => {
    const mounted = panel([carroll, dodgson]);
    expect(text(mounted)).toContain("Carroll, Lewis");
    expect(text(mounted)).not.toContain("Dodgson, Charles");

    const toggle = collapsedControl();
    expect(toggle.tagName).toBe("BUTTON");
    expect(toggle.getAttribute("type")).toBe("button");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(text(toggle)).toContain("+1");
    expect(toggle.querySelector(".lucide-chevron-down")).not.toBeNull();
  });

  it("starts expanded when the caller asks for it", () => {
    mount(
      <CollaboratorsDropdown contributors={[carroll, dodgson]} defaultOpen />,
    );
    expect(text()).toContain("Dodgson, Charles");
    expect(expandedControl().getAttribute("aria-expanded")).toBe("true");
  });

  it("expands inline to every contributor and flips to a chevron-up control", () => {
    const mounted = panel([carroll, dodgson]);
    click(collapsedControl());

    expect(text(mounted)).toContain("Dodgson, Charles");
    const toggle = expandedControl();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(text(toggle)).not.toContain("+1");
    expect(toggle.querySelector(".lucide-chevron-up")).not.toBeNull();

    const controlled = toggle.getAttribute("aria-controls");
    expect(controlled).toBeTruthy();
    expect(document.getElementById(controlled as string)).not.toBeNull();
  });

  it("collapses back and removes the extra rows", () => {
    const mounted = panel([carroll, dodgson]);
    click(collapsedControl());
    click(expandedControl());

    expect(text(mounted)).not.toContain("Dodgson, Charles");
    expect(text(mounted)).toContain("+1");
    expect(collapsedControl().getAttribute("aria-expanded")).toBe("false");
  });

  it("lists the extra rows in the container the toggle controls", () => {
    panel([carroll, dodgson]);
    click(collapsedControl());
    const id = expandedControl().getAttribute("aria-controls") as string;
    const region = document.getElementById(id);
    expect(region?.getAttribute("role")).toBe("list");
    expect(region?.querySelectorAll('[role="listitem"], li')).toHaveLength(1);
    expect(region?.textContent).toContain("Dodgson, Charles");
    // The first contributor stays outside the expansion.
    expect(region?.textContent).not.toContain("Carroll, Lewis");
  });

  it("keeps the panel on the 330px bordered card surface", () => {
    const mounted = panel([carroll, dodgson]);
    const surface = mounted.firstElementChild as Element | null;
    if (!surface) throw new Error("the panel is not mounted");
    expect(classTokens(surface)).toEqual(
      expect.arrayContaining([
        "w-full",
        "max-w-[330px]",
        "rounded-sm",
        "border",
        "border-border",
        "bg-border",
        "flex-col",
        "gap-px",
      ]),
    );
  });
});

describe("CollaboratorsDropdown links", () => {
  it("links a contributor to their agent page when agentId is present", () => {
    const mounted = panel([carroll]);
    const link = mounted.querySelector<HTMLAnchorElement>("a");
    expect(link?.getAttribute("href")).toBe("/agents/7");
    expect(text(link)).toBe("Carroll, Lewis");
  });

  it("renders a contributor without agentId as plain text", () => {
    const mounted = panel([{ author: "Anonymous", role: "author" }]);
    expect(mounted.querySelector("a")).toBeNull();
    expect(text(mounted)).toContain("Anonymous");
  });
});

describe("CollaboratorsDropdown without contributors", () => {
  it("renders nothing", () => {
    const mounted = panel([]);
    expect(mounted.textContent).toBe("");
    expect(mounted.querySelector("*")).toBeNull();
  });
});
