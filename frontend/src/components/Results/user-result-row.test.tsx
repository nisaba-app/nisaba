// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Link from "next/link";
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
  it("renders the resolved user name and no badge for a normal user", () => {
    const { container } = render(<UserResultRow user={user} />);

    expect(screen.getAllByText("A Reader")[0]).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="badge"]'),
    ).not.toBeInTheDocument();
  });

  it("shows exactly one admin badge and none for a normal user", () => {
    const { container } = render(
      <>
        <UserResultRow user={user} />
        <UserResultRow user={admin} />
      </>,
    );

    const badges = container.querySelectorAll('[data-slot="badge"]');
    expect(badges).toHaveLength(1);
    expect(badges[0]).toHaveTextContent("admin");
  });

  it("renders a caller-supplied link around the row", () => {
    render(
      <Link href="/users/u1">
        <UserResultRow user={user} />
      </Link>,
    );

    const link = screen.getByRole("link", { name: /A Reader/ });
    expect(link).toHaveAttribute("href", "/users/u1");
    expect(link).toHaveTextContent("A Reader");
  });
});
