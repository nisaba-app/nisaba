import { describe, expect, it } from "vitest";
import { getAgentImageUrl } from "./agents";

describe("getAgentImageUrl", () => {
  it("routes an external source through the cached agent endpoint", () => {
    expect(
      getAgentImageUrl({
        id: 9,
        image: "https://example.com/agents/9.jpg",
      }),
    ).toBe("/api/agents/9/image");
  });

  it("returns undefined when the agent has no image", () => {
    expect(getAgentImageUrl({ id: 9, image: null })).toBeUndefined();
    expect(getAgentImageUrl({ id: 9 })).toBeUndefined();
  });
});
