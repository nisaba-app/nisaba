import { getCachedImageUrl } from "@ft/shared/config";

export interface AgentImageSource {
  id: number;
  image?: string | null;
}

/** Return the agent's image endpoint, or undefined when it has no image. */
export function getAgentImageUrl(agent: AgentImageSource): string | undefined {
  return getCachedImageUrl({
    kind: "agentImage",
    id: agent.id,
    sourceUrl: agent.image,
  });
}
