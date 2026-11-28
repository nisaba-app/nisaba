import { readdir, rm } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildCachedImageApiPath,
  buildCachedImagePaths,
  removeCachedImage,
} from "./cached-image-paths";
import { getImageSourceVersion } from "./image-source";

vi.mock("node:fs/promises", () => ({
  readdir: vi.fn(),
  rm: vi.fn(),
}));

const sourceUrl = "https://example.com/cover.png";

describe("cached image paths", () => {
  it("builds the same-origin API path for both kinds", () => {
    expect(buildCachedImageApiPath("bookCover", 7)).toBe("/api/books/7/cover");
    expect(buildCachedImageApiPath("agentImage", 7)).toBe(
      "/api/agents/7/image",
    );
  });

  it.each([
    {
      kind: "bookCover" as const,
      staticPath: `/images/covers/books/7-${getImageSourceVersion(sourceUrl)}.jpg`,
    },
    {
      kind: "agentImage" as const,
      staticPath: `/images/agents/7-${getImageSourceVersion(sourceUrl)}.jpg`,
    },
  ])("versions the cached file for $kind", ({ kind, staticPath }) => {
    expect(buildCachedImagePaths(kind, 7, sourceUrl)).toEqual({
      staticPath,
      cacheFilePath: `/srv/public${staticPath}`,
    });
  });

  it("uses a different cache entry when the source URL changes", () => {
    const first = buildCachedImagePaths("agentImage", 7, sourceUrl);
    const second = buildCachedImagePaths(
      "agentImage",
      7,
      "https://example.com/other.png",
    );

    expect(first.staticPath).not.toBe(second.staticPath);
    expect(first.cacheFilePath).not.toBe(second.cacheFilePath);
  });

  it("falls back to the unversioned path when there is no source", () => {
    expect(buildCachedImagePaths("agentImage", 7, null)).toEqual({
      staticPath: "/images/agents/7.jpg",
      cacheFilePath: "/srv/public/images/agents/7.jpg",
    });
  });
});

describe("removeCachedImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("removes all cached versions and any legacy file for the entity", async () => {
    vi.mocked(readdir).mockResolvedValue([
      "7.jpg",
      "7-abc.jpg",
      "7-def.jpg",
      "8-abc.jpg",
      "notes.txt",
    ] as unknown as Awaited<ReturnType<typeof readdir>>);

    await removeCachedImage("agentImage", 7);

    expect(readdir).toHaveBeenCalledWith("/srv/public/images/agents");
    expect(vi.mocked(rm).mock.calls.map(([name]) => name)).toEqual([
      "/srv/public/images/agents/7.jpg",
      "/srv/public/images/agents/7-abc.jpg",
      "/srv/public/images/agents/7-def.jpg",
    ]);
  });

  it("does nothing when the cache directory does not exist", async () => {
    vi.mocked(readdir).mockRejectedValue(
      Object.assign(new Error("missing"), { code: "ENOENT" }),
    );

    await expect(removeCachedImage("bookCover", 7)).resolves.toBeUndefined();
    expect(rm).not.toHaveBeenCalled();
  });
});
