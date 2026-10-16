import type { Discussion, UserProfile, User } from "@/types";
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

export async function fetchUserById(id: string) {
  return await apiFetch<UserProfile>(`users/${id}`);
}

export async function fetchDiscussionByUserId(userId: string) {
  return await apiFetch<Discussion[]>(`users/${userId}/discussions`);
}
