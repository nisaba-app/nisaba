// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Agent } from "@/types";
import { AgentDetail } from "./agents-detail";

afterEach(cleanup);

function agentWithImage(image: string | null): Agent {
  return {
    id: 9,
    name: "Ambrose Bierce",
    aliases: [],
    image,
    booksCover: [],
    updatedAt: new Date(0),
  } as unknown as Agent;
}

describe("AgentDetail portrait", () => {
  it("uses the cached endpoint and restores the placeholder on error", () => {
    const { rerender } = render(<AgentDetail agent={agentWithImage(null)} />);

    expect(screen.getByText("Image is not available")).toBeInTheDocument();

    rerender(
      <AgentDetail
        agent={agentWithImage("https://example.com/agents/9.jpg")}
      />,
    );

    const portrait = screen.getByRole("img", {
      name: "Ambrose Bierce portrait",
    });
    expect(portrait).toHaveAttribute("src", "/api/agents/9/image");

    fireEvent.error(portrait);

    expect(
      screen.queryByRole("img", { name: "Ambrose Bierce portrait" }),
    ).toBeNull();
    expect(screen.getByText("Image is not available")).toBeInTheDocument();
  });
});
