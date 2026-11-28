import path from "node:path";
import { access, mkdir, rename, rm, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ensureCachedImage } from "./cached-image";

const jpegBytes = Buffer.from("converted-jpeg");
const cacheFilePath = "/srv/public/images/agents/7.jpg";
const sourceUrl = "https://example.com/portrait.png";

vi.mock("node:fs/promises", () => ({
  access: vi.fn(),
  mkdir: vi.fn(),
  rename: vi.fn(),
  rm: vi.fn(),
  writeFile: vi.fn(),
}));

vi.mock("sharp", () => ({ default: vi.fn() }));

const fetchMock = vi.fn();

function request(
  overrides: Partial<Parameters<typeof ensureCachedImage>[0]> = {},
) {
  return { sourceUrl, cacheFilePath, label: "portrait", ...overrides };
}

function imageResponse({
  status = 200,
  contentType = "image/jpeg",
  contentLength = "7",
  bytes = Buffer.from("source"),
}: {
  status?: number;
  contentType?: string;
  contentLength?: string;
  bytes?: Buffer;
} = {}): Response {
  const headers: Record<string, string> = {
    "content-type": contentType,
    "content-length": contentLength,
  };

  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
    arrayBuffer: async () => bytes,
  } as unknown as Response;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  vi.mocked(access).mockRejectedValue(new Error("ENOENT"));
  vi.mocked(mkdir).mockResolvedValue(undefined);
  vi.mocked(rename).mockResolvedValue(undefined);
  vi.mocked(rm).mockResolvedValue(undefined);
  vi.mocked(writeFile).mockResolvedValue(undefined);
  vi.mocked(sharp).mockImplementation(
    () =>
      ({
        rotate: () => ({ jpeg: () => ({ toBuffer: async () => jpegBytes }) }),
      }) as unknown as ReturnType<typeof sharp>,
  );
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ensureCachedImage", () => {
  it("downloads, converts, and atomically writes a valid image", async () => {
    fetchMock.mockResolvedValue(imageResponse());

    expect(
      await ensureCachedImage(request({ sourceUrl: ` ${sourceUrl} ` })),
    ).toBe(cacheFilePath);
    expect(fetchMock).toHaveBeenCalledWith(
      sourceUrl,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(mkdir).toHaveBeenCalledWith(path.dirname(cacheFilePath), {
      recursive: true,
    });

    const [tempPath, bytes] = vi.mocked(writeFile).mock.calls[0]!;
    expect(String(tempPath).startsWith(`${cacheFilePath}.`)).toBe(true);
    expect(bytes).toEqual(jpegBytes);
    expect(rename).toHaveBeenCalledWith(tempPath, cacheFilePath);
  });

  it("returns the cached path without fetching when the file exists", async () => {
    vi.mocked(access).mockResolvedValue(undefined);

    expect(await ensureCachedImage(request())).toBe(cacheFilePath);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { name: "no source", source: "" },
    { name: "unsafe URL", source: "http://127.0.0.1/secret.png" },
    { name: "failed download", response: imageResponse({ status: 503 }) },
    {
      name: "non-image response",
      response: imageResponse({ contentType: "text/html" }),
    },
    {
      name: "oversized header",
      response: imageResponse({
        contentLength: String(5 * 1024 * 1024 + 1),
      }),
    },
    {
      name: "oversized body",
      response: imageResponse({
        bytes: Buffer.alloc(5 * 1024 * 1024 + 1),
      }),
    },
  ])("returns null without writing for $name", async ({ source, response }) => {
    if (response) fetchMock.mockResolvedValue(response);

    expect(
      await ensureCachedImage(request({ sourceUrl: source ?? sourceUrl })),
    ).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(response ? 1 : 0);
    expect(writeFile).not.toHaveBeenCalled();
  });

  it("shares one download between simultaneous requests for the same path", async () => {
    let resolveFetch!: (response: Response) => void;
    fetchMock.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const sharedRequest = {
      sourceUrl: "https://example.com/11.png",
      cacheFilePath: "/srv/public/images/agents/11.jpg",
    };
    const first = ensureCachedImage(request(sharedRequest));
    const second = ensureCachedImage(request(sharedRequest));

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    resolveFetch(imageResponse());

    expect(await Promise.all([first, second])).toEqual([
      sharedRequest.cacheFilePath,
      sharedRequest.cacheFilePath,
    ]);
    expect(writeFile).toHaveBeenCalledTimes(1);
  });

  it("removes the temp file when writing fails", async () => {
    fetchMock.mockResolvedValue(imageResponse());
    vi.mocked(writeFile).mockRejectedValue(new Error("disk full"));

    expect(await ensureCachedImage(request())).toBeNull();

    const [tempPath] = vi.mocked(writeFile).mock.calls[0]!;
    expect(rm).toHaveBeenCalledWith(tempPath, { force: true });
    expect(rename).not.toHaveBeenCalled();
  });
});
