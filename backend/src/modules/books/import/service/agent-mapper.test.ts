// -----------------------------------------------------------------------------
// Agent mapper tests: the bridge payload's Wikipedia-sourced `image` and `bio`
// must both reach the agents row, without erasing stored values on a re-seed.
// -----------------------------------------------------------------------------
import { describe, expect, it } from "vitest";
import type { BookAgent } from "../dto/books.types";
import { mapAgentToRow } from "./agent-mapper";

const agent: BookAgent = {
  role: "author",
  pg_id: 42,
  name: "Verne, Jules",
  aliases: ["Verne, Jules Gabriel"],
  external_urls: ["https://en.wikipedia.org/wiki/Jules_Verne"],
  birth_date: 1828,
  death_date: 1905,
  image:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/j.jpg/330px-j.jpg",
  bio: "Jules Gabriel Verne was a French novelist.",
};

describe("mapAgentToRow", () => {
  it("stores the seeded image and bio", () => {
    expect(mapAgentToRow(agent)).toMatchObject({
      name: "Verne, Jules",
      image: agent.image,
      bio: agent.bio,
      externalUrls: agent.external_urls,
    });
  });

  it("keeps stored image and bio when the parser omits them", () => {
    expect(
      mapAgentToRow(
        { ...agent, image: undefined, bio: undefined },
        { image: "stored-image", bio: "stored bio" },
      ),
    ).toMatchObject({ image: "stored-image", bio: "stored bio" });
  });

  it("stores nulls for a new agent without Wikipedia data", () => {
    expect(
      mapAgentToRow({ ...agent, image: undefined, bio: undefined }),
    ).toMatchObject({ image: null, bio: null });
  });
});
