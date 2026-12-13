// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AgentBiography } from "./agents-bio";

afterEach(cleanup);

describe("AgentBiography", () => {
  it("renders the bio stored on the agent", () => {
    render(<AgentBiography bio="Jules Gabriel Verne was a French novelist." />);

    expect(
      screen.getByText("Jules Gabriel Verne was a French novelist."),
    ).toBeInTheDocument();
  });

  it("shows the unavailable message when the database has no bio", () => {
    render(<AgentBiography bio={null} />);

    expect(screen.getByText("Bio unavailable.")).toBeInTheDocument();
  });
});
