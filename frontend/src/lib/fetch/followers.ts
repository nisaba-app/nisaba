import { FollowStatus } from "@ft/shared";
import { apiFetch } from "./fetch";
import { User } from "../auth-client";

export async function addFollower(userId: string) {
  return await apiFetch<FollowStatus>(`followers/${userId}`, {
    options: {
      method: "POST",
      credentials: "include",
    },
  });
}

export async function deletFollower(userId: string) {
  return await apiFetch<FollowStatus>(`followers/${userId}`, {
    options: { method: "DELETE", credentials: "include" },
  });
}
export async function fetchFollowStatus(userId: string, cookie?: string) {
  return apiFetch<FollowStatus>(`users/${userId}/follow-status`, {
    options: {
      credentials: "include",
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    },
  });
}

export async function listFollowers(userId: string, cookie?: string) {
  return apiFetch<User[]>(`users/${userId}/followers`, {
    options: {
      credentials: "include",
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    },
  });
}

export async function listFollowing(userId: string, cookie?: string) {
  return apiFetch<User[]>(`users/${userId}/following`, {
    options: {
      credentials: "include",
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    },
  });
}
