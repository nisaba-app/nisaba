import { User, UsersStats } from "@/types";
import { apiFetch } from "./fetch";
import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";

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

export async function fetchUsersStats(headers: ReadonlyHeaders) {
  return await apiFetch<UsersStats>("users/stats", {
    options: {
      headers,
    },
  });
}
