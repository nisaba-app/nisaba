// -----------------------------------------------------------------------------
// Agent payload to agents row mapper.
// File: agent-mapper.ts
// Module: books/import/service
//
// Purpose:
//   Single home for the BookAgent -> agents row field mapping, shared by the
//   insert and the update branch of getOrCreateAgent so both always write the
//   same columns.
//
// Notes:
//   - Pure: no database handle and no side effects, so it is unit-testable
//     without a live connection.
//   - `image` and `bio` are optional in the parser payload (omitted when the
//     Wikipedia lookup misses), so an update keeps the stored values instead
//     of erasing them.
// -----------------------------------------------------------------------------
import { agents } from "@ft/shared/schema";
import type { BookAgent } from "../dto/books.types";

type AgentRow = typeof agents.$inferInsert;

export function mapAgentToRow(
  agent: BookAgent,
  current?: Pick<AgentRow, "image" | "bio"> | null,
): AgentRow {
  return {
    name: agent.name,
    aliases: agent.aliases ?? [],
    externalUrls: agent.external_urls ?? [],
    birthDate: agent.birth_date,
    deathDate: agent.death_date,
    image: agent.image ?? current?.image ?? null,
    bio: agent.bio ?? current?.bio ?? null,
  };
}
