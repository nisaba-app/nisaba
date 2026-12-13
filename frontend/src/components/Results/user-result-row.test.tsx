// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { UserResultRow } from "./user-result-row";
import type { User } from "@/types";

const user = {
  id: "u1",
  name: "reader",
  fullName: "A Reader",
  email: "reader@example.com",
  role: "user",
  image: null,
} as unknown as User;

const admin = {
  ...user,
  id: "u2",
  name: "editor",
  fullName: "An Admin",
  role: "admin",
} as unknown as User;

afterEach(cleanup);

describe("UserResultRow", () => {
  it("renders the resolved user name and badges admins only", () => {
    const { container } = render(
      <>
        <UserResultRow user={user} />
        <UserResultRow user={admin} />
      </>,
    );

    expect(screen.getAllByText("A Reader").length).toBeGreaterThan(0);
    const badges = container.querySelectorAll('[data-slot="badge"]');
    expect(badges).toHaveLength(1);
    expect(badges[0]).toHaveTextContent("admin");
  });
});
