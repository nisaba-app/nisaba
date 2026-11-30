import type { Agent as AgentRow } from "@ft/shared/schema";

export type Agent = AgentRow & {
  titles: string[];
  booksCover: Array<{ id: number; title: string; cover: string }>;
};
