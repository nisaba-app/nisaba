import { User } from "@/types";
import { apiFetch } from "./fetch";

// Get all users filtered by search params
export async function fetchUsers(
  query?: URLSearchParams,
  init?: { signal?: AbortSignal },
) {
  return await apiFetch<User[]>("users", {
    query,
    options: init?.signal ? { signal: init.signal } : undefined,
  });
}
