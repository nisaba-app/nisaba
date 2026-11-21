// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  CollaboratorRow,
  CollaboratorsDropdown,
} from "./collaborators-dropdown";
import type { BookContributor } from "@/types";

afterEach(cleanup);

const author: BookContributor = {
  author: "Carroll, Lewis",
  role: "author",
  agentId: 7,
};

const illustrator: BookContributor = {
  author: "Dodgson, Charles",
  role: "illustrator",
};

describe("CollaboratorsDropdown", () => {
  it("renders nothing without contributors", () => {
    const { container } = render(<CollaboratorsDropdown contributors={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows the first contributor and hides the rest behind a toggle", async () => {
    const user = userEvent.setup();
    render(<CollaboratorsDropdown contributors={[author, illustrator]} />);

    expect(
      screen.getByRole("link", { name: "Carroll, Lewis" }),
    ).toHaveAttribute("href", "/agents/7");
    expect(screen.queryAllByText("Dodgson, Charles")).toHaveLength(0);
    expect(
      screen.getByRole("button", { name: "Show 1 more collaborators" }),
    ).toHaveAttribute("aria-expanded", "false");

    await user.click(
      screen.getByRole("button", { name: "Show 1 more collaborators" }),
    );

    // Avatar repeats the name in an sr-only span, so it matches twice.
    expect(screen.getAllByText("Dodgson, Charles").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: "Hide collaborators" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("collapses again on a second click", async () => {
    const user = userEvent.setup();
    render(<CollaboratorsDropdown contributors={[author, illustrator]} />);

    await user.click(
      screen.getByRole("button", { name: "Show 1 more collaborators" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Hide collaborators" }),
    );

    expect(screen.queryAllByText("Dodgson, Charles")).toHaveLength(0);
    expect(
      screen.getByRole("button", { name: "Show 1 more collaborators" }),
    ).toBeInTheDocument();
  });

  it("starts expanded when defaultOpen is set", () => {
    render(
      <CollaboratorsDropdown
        contributors={[author, illustrator]}
        defaultOpen
      />,
    );

    expect(screen.getAllByText("Dodgson, Charles").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: "Hide collaborators" }),
    ).toBeInTheDocument();
  });

  it("puts only the extra rows in the region controlled by the toggle", async () => {
    const user = userEvent.setup();
    render(<CollaboratorsDropdown contributors={[author, illustrator]} />);

    const toggle = screen.getByRole("button", {
      name: "Show 1 more collaborators",
    });
    await user.click(toggle);

    const region = document.getElementById(
      toggle.getAttribute("aria-controls") as string,
    );
    expect(region).not.toBeNull();
    expect(within(region as HTMLElement).getAllByRole("listitem")).toHaveLength(
      1,
    );
    expect(region).toHaveTextContent("Dodgson, Charles");
    expect(region).not.toHaveTextContent("Carroll, Lewis");
  });

  it("renders a contributor without an agentId as text, not a link", () => {
    render(<CollaboratorsDropdown contributors={[illustrator]} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getAllByText("Dodgson, Charles").length).toBeGreaterThan(0);
  });

  it("shows a capitalized role badge", () => {
    render(<CollaboratorsDropdown contributors={[author]} />);

    expect(screen.getByText("Author")).toBeInTheDocument();
  });

  it("omits the role badge when the role is empty", () => {
    render(
      <CollaboratorsDropdown
        contributors={[{ author: "Anonymous", role: "" }]}
      />,
    );

    expect(screen.queryByText("Author")).not.toBeInTheDocument();
    expect(screen.getAllByText("Anonymous").length).toBeGreaterThan(0);
  });
});

describe("CollaboratorRow", () => {
  it("renders a caller-supplied trailing slot", () => {
    render(
      <CollaboratorRow contributor={author} trailing={<span>Default</span>} />,
    );

    expect(screen.getByText("Default")).toBeInTheDocument();
  });
});
