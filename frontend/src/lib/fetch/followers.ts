import { FollowStatus, FollowUser } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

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
  return apiFetch<FollowUser[]>(`users/${userId}/followers`, {
    options: {
      credentials: "include",
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    },
  });
}

export async function listFollowing(userId: string, cookie?: string) {
  return apiFetch<FollowUser[]>(`users/${userId}/following`, {
    options: {
      credentials: "include",
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    },
  });
}
