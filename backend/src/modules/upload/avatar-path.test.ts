import { describe, expect, it } from "vitest";
import { buildAvatarPath, getAvatarFileName } from "./avatar-path";

describe("avatar paths", () => {
  it("stores a same-origin path with no host or port", () => {
    expect(buildAvatarPath("u1", "avatar-123.png")).toBe(
      "/images/u1/avatar-123.png",
    );
  });

  it.each([
    ["/images/u1/avatar-old.png", "avatar-old.png"],
    ["https://localhost:8443/images/u1/avatar-old.png", "avatar-old.png"],
    ["https://example.com/avatar-old.png", "avatar-old.png"],
    ["/42avatar.png", "42avatar.png"],
  ])("extracts the file name from %s", (image, fileName) => {
    expect(getAvatarFileName(image)).toBe(fileName);
  });
});
