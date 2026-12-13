// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CollaboratorsDropdown } from "./collaborators-dropdown";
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

  it("shows the first contributor, hides the rest behind a toggle, and collapses again", async () => {
    const user = userEvent.setup();
    render(<CollaboratorsDropdown contributors={[author, illustrator]} />);

    expect(
      screen.getByRole("link", { name: "Carroll, Lewis" }),
    ).toHaveAttribute("href", "/agents/7");
    // WCAG 2.5.8: the byline link must be at least 24px tall.
    expect(screen.getByRole("link", { name: "Carroll, Lewis" })).toHaveClass(
      "inline-flex",
      "min-h-6",
      "min-w-6",
      "items-center",
    );
    expect(screen.getByText("Author")).toBeInTheDocument();
    expect(screen.queryAllByText("Dodgson, Charles")).toHaveLength(0);

    const toggle = screen.getByRole("button", {
      name: "Show 1 more collaborators",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);

    // Avatar repeats the name in an sr-only span, so it matches twice.
    expect(screen.getAllByText("Dodgson, Charles").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: "Hide collaborators" }),
    ).toHaveAttribute("aria-expanded", "true");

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

  it("renders a contributor without an agentId or role as plain text, with no badge", () => {
    render(
      <CollaboratorsDropdown
        contributors={[{ author: "Anonymous", role: "" }]}
      />,
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getAllByText("Anonymous").length).toBeGreaterThan(0);
    expect(screen.queryByText("Author")).not.toBeInTheDocument();
  });
});
