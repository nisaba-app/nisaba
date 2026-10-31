import { User } from "../auth-client";
import { apiFetch } from "./fetch";

type ImageURL = {
  image: NonNullable<User["image"]>;
};

export async function uploadAvatar(body: FormData) {
  return await apiFetch<ImageURL>("upload/avatar", {
    options: {
      method: "PUT",
      body,
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
    },
  });
}

export async function deleteAvatar(userId: string) {
  return await apiFetch<ImageURL>("upload/avatar/" + userId, {
    options: {
      method: "DELETE",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
    },
  });
}
