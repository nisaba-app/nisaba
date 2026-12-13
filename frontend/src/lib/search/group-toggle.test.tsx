// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { GroupToggle } from "./group-toggle";

afterEach(cleanup);

describe("GroupToggle", () => {
  it("starts expanded and toggles its panel", async () => {
    const user = userEvent.setup();
    render(
      <GroupToggle groupKey="Books" label="Books">
        <div>book row</div>
      </GroupToggle>,
    );

    const button = screen.getByRole("button", { name: /Books/ });
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("book row")).toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("book row")).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("book row")).toBeInTheDocument();
  });

  it("keeps group state independent", async () => {
    const user = userEvent.setup();
    render(
      <>
        <GroupToggle groupKey="Books" label="Books">
          <div>book row</div>
        </GroupToggle>
        <GroupToggle groupKey="Authors" label="Authors">
          <div>author row</div>
        </GroupToggle>
      </>,
    );

    await user.click(screen.getByRole("button", { name: /Books/ }));

    expect(screen.queryByText("book row")).not.toBeInTheDocument();
    expect(screen.getByText("author row")).toBeInTheDocument();
  });
});
