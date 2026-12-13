import { Agent } from "@/types";
import { apiFetch } from "./fetch";

export async function fetchAgent(id: string) {
  return await apiFetch<Agent>(`agents/${id}`, {});
}

export async function fetchAgents(
  query?: URLSearchParams,
  init?: { signal?: AbortSignal },
) {
  return await apiFetch<Agent[]>("agents", {
    query,
    options: init?.signal ? { signal: init.signal } : undefined,
  });
}
