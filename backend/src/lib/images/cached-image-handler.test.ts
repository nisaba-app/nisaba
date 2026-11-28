import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureCachedImage } from "@/lib/images/cached-image";
import {
  createCachedImageHandler,
  type CachedImageHandlerConfig,
} from "./cached-image-handler";
import { buildCachedImagePaths } from "./cached-image-paths";

vi.mock("@/lib/images/cached-image", () => ({
  ensureCachedImage: vi.fn(),
}));

const ensureCachedImageMock = vi.mocked(ensureCachedImage);

type TestEntity = {
  id: number;
  externalCoverUrl?: string | null;
  image?: string | null;
};

type TestConfig = CachedImageHandlerConfig<TestEntity> & {
  name: string;
  sourceField: "externalCoverUrl" | "image";
  sourceUrl: string;
};

function createFindByIdMock() {
  return vi.fn(async (_id: number): Promise<TestEntity | null> => null);
}

const configs: TestConfig[] = [
  {
    name: "book cover",
    kind: "bookCover",
    findById: createFindByIdMock(),
    getSourceUrl: (book) => book.externalCoverUrl,
    notFoundCode: "BOOK_NOT_FOUND",
    missingImageDetails: "This book has no available cover",
    sourceField: "externalCoverUrl",
    sourceUrl: "https://example.com/cover.png",
  },
  {
    name: "agent image",
    kind: "agentImage",
    findById: createFindByIdMock(),
    getSourceUrl: (agent) => agent.image,
    notFoundCode: "AGENT_NOT_FOUND",
    missingImageDetails: "This agent has no available image",
    sourceField: "image",
    sourceUrl: "https://example.com/portrait.png",
  },
];

function mockResponse() {
  const res = {
    set: vi.fn(),
    redirect: vi.fn(),
    sendError: vi.fn(),
  };
  return { res, typedRes: res as unknown as Response };
}

const req = { params: { id: "7" } } as unknown as Request;

beforeEach(() => {
  vi.clearAllMocks();
  ensureCachedImageMock.mockReset();
});

describe.each(configs)("$name handler", (config) => {
  it("reports the entity-specific error without caching when the entity is missing", async () => {
    vi.mocked(config.findById).mockResolvedValue(undefined);
    const { res, typedRes } = mockResponse();

    await createCachedImageHandler(config)(req, typedRes);

    expect(config.findById).toHaveBeenCalledWith(7);
    expect(res.sendError).toHaveBeenCalledWith({ code: config.notFoundCode });
    expect(ensureCachedImageMock).not.toHaveBeenCalled();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND without redirecting when there is no source image", async () => {
    vi.mocked(config.findById).mockResolvedValue({
      id: 7,
      [config.sourceField]: null,
    });
    ensureCachedImageMock.mockResolvedValue(null);
    const { res, typedRes } = mockResponse();
    const paths = buildCachedImagePaths(config.kind, 7, null);

    await createCachedImageHandler(config)(req, typedRes);

    expect(ensureCachedImageMock).toHaveBeenCalledWith({
      sourceUrl: null,
      cacheFilePath: paths.cacheFilePath,
      label: `${config.kind} for 7`,
    });
    expect(res.sendError).toHaveBeenCalledWith({
      code: "NOT_FOUND",
      details: config.missingImageDetails,
    });
    expect(res.set).not.toHaveBeenCalled();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it("redirects to the versioned cached JPEG with a public cache header", async () => {
    vi.mocked(config.findById).mockResolvedValue({
      id: 7,
      [config.sourceField]: config.sourceUrl,
    });
    const paths = buildCachedImagePaths(config.kind, 7, config.sourceUrl);
    ensureCachedImageMock.mockResolvedValue(paths.cacheFilePath);
    const { res, typedRes } = mockResponse();

    await createCachedImageHandler(config)(req, typedRes);

    expect(ensureCachedImageMock).toHaveBeenCalledWith({
      sourceUrl: config.sourceUrl,
      cacheFilePath: paths.cacheFilePath,
      label: `${config.kind} for 7`,
    });
    expect(res.set).toHaveBeenCalledWith({
      "Cache-Control": "public, max-age=300",
    });
    expect(res.redirect).toHaveBeenCalledWith(302, paths.staticPath);
    expect(paths.staticPath).toContain(`/7-`);
    expect(res.sendError).not.toHaveBeenCalled();
  });
});
