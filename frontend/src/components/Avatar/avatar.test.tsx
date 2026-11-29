// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Avatar from "./avatar";

afterEach(cleanup);

describe("Avatar identity", () => {
  it("links an agent to /agents when link is enabled", () => {
    render(<Avatar agent={{ id: 7, name: "Ada Lovelace" }} link />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/agents/7");
  });

  it("does not link an agent without an id", () => {
    render(<Avatar agent={{ name: "Anonymous" }} link />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("still links users to /users", () => {
    render(<Avatar user={{ id: "user-1", name: "Grace Hopper" }} link />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/users/user-1");
  });
});
