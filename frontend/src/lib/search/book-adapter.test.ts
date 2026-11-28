import { describe, expect, it } from "vitest";
import { getBookCoverUrl } from "./book-adapter";

describe("getBookCoverUrl", () => {
  it("prefers a stored local path over the external source", () => {
    expect(
      getBookCoverUrl({
        id: 7,
        localCoverPath: "/images/covers/books/7.jpg",
        externalCoverUrl: "https://example.com/covers/7.jpg",
      }),
    ).toBe("/images/covers/books/7.jpg");
  });

  it("routes an external-only cover through the cached book endpoint", () => {
    expect(
      getBookCoverUrl({
        id: 42,
        externalCoverUrl: "https://example.com/covers/42.jpg",
      }),
    ).toBe("/api/books/42/cover");
  });

  it("returns undefined when there is no cover", () => {
    expect(getBookCoverUrl({ id: 7 })).toBeUndefined();
    expect(getBookCoverUrl(null)).toBeUndefined();
    expect(getBookCoverUrl(undefined)).toBeUndefined();
  });
});
