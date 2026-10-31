import type { AgentRow } from "../database-schemas";
import type { Serialized } from "./serialized";

export type AgentBooksCover = {
  title: string;
  cover: string;
  id: number;
};

export type Agent = Serialized<AgentRow> & {
  titles: string[];
  booksCover: AgentBooksCover[];
};

export type AgentBioProps = {
  externalUrls: string[] | null;
};
