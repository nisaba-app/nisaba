import type { Discussion, UserProfile, User, UsersStats } from "@/types";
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

export async function fetchUserById(id: string) {
  return await apiFetch<UserProfile>(`users/${id}`);
}

export async function fetchDiscussionByUserId(userId: string) {
  return await apiFetch<Discussion[]>(`users/${userId}/discussions`);
}

export async function fetchUsersStats(headers: ReadonlyHeaders) {
  return await apiFetch<UsersStats>("users/stats", {
    options: {
      headers,
    },
  });
}

export async function fetchUserById(id: string) {
  return await apiFetch<UserProfile>(`users/${id}`);
}

export async function fetchDiscussionByUserId(userId: string) {
  return await apiFetch<Discussion[]>(`users/${userId}/discussions`);
}
