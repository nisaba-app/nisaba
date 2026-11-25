// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DiscussionRow from "./discussion-row";
import type { DiscussionWithUser } from "@/types";

vi.mock("@/components/Avatar/avatar", () => ({
  default: () => <span>Author</span>,
}));

afterEach(cleanup);

const item: DiscussionWithUser = {
  id: 7,
  title: "The King in Yellow",
  bookId: 42,
  userId: "user-1",
  createdAt: new Date(0).toISOString(),
  updatedAt: null,
  bookTitle: "The King in Yellow",
  user: { name: "Robert W. Chambers", image: null },
  commentCount: 3,
};

it("renders a discussion row", () => {
  render(<DiscussionRow item={item} showBookTitle />);

  expect(screen.getByRole("heading", { name: item.title })).toBeTruthy();
  expect(
    screen.getByRole("link", { name: `View discussion: ${item.title}` }),
  ).toBeTruthy();
});

it.each([
  { commentCount: 3, label: "2 comments" },
  { commentCount: 1, label: "0 comments" },
])("shows $label", ({ commentCount, label }) => {
  render(<DiscussionRow item={{ ...item, commentCount }} />);

  expect(screen.getByLabelText(label)).toBeTruthy();
});

it("hides the avatar when showAvatar is false", () => {
  render(<DiscussionRow item={item} showAvatar={false} />);

  expect(screen.queryByText("Author")).toBeNull();
});
