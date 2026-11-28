import { describe, expect, it } from "vitest";
import {
  getImageSourceVersion,
  ImageSourceUrlSchema,
  isAllowedImageSourceUrl,
} from "./image-source";

describe("isAllowedImageSourceUrl", () => {
  it.each([
    "https://example.com/cover.jpg",
    "http://upload.wikimedia.org/portrait.png",
  ])("allows public http(s) URLs (%s)", (url) => {
    expect(isAllowedImageSourceUrl(url)).toBe(true);
  });

  it.each([
    "http://localhost/cover.jpg",
    "http://127.0.0.1/cover.jpg",
    "http://10.0.0.5/cover.jpg",
    "http://192.168.1.1/cover.jpg",
    "http://172.16.0.1/cover.jpg",
    "http://169.254.169.254/latest/meta-data",
    "http://[::1]/cover.jpg",
    "http://[::ffff:127.0.0.1]/cover.jpg",
    "https://service.internal/cover.jpg",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "not a url",
  ])("rejects unsafe URLs (%s)", (url) => {
    expect(isAllowedImageSourceUrl(url)).toBe(false);
  });
});

describe("ImageSourceUrlSchema", () => {
  it("accepts a public URL", () => {
    expect(
      ImageSourceUrlSchema.safeParse("https://example.com/a.png").success,
    ).toBe(true);
  });

  it("rejects a private URL", () => {
    expect(
      ImageSourceUrlSchema.safeParse("http://127.0.0.1/a.png").success,
    ).toBe(false);
  });
});

describe("getImageSourceVersion", () => {
  it("is stable for the same source and different for another", () => {
    expect(getImageSourceVersion("  https://example.com/a.png  ")).toBe(
      getImageSourceVersion("https://example.com/a.png"),
    );
    expect(getImageSourceVersion("https://example.com/a.png")).not.toBe(
      getImageSourceVersion("https://example.com/b.png"),
    );
  });
});
