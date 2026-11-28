// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentBiography } from "./agents-bio";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AgentBiography", () => {
  it("renders the bio stored on the agent", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    render(<AgentBiography bio="Jules Gabriel Verne was a French novelist." />);

    expect(
      screen.getByText("Jules Gabriel Verne was a French novelist."),
    ).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows the unavailable message when the database has no bio", () => {
    render(<AgentBiography bio={null} />);

    expect(screen.getByText("Bio unavailable.")).toBeInTheDocument();
    expect(screen.queryByText(/Wikipedia/)).not.toBeInTheDocument();
  });
});
