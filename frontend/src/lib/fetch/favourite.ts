import { FavouriteEntry } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

export async function createFavourite(bookId: number) {
  return await apiPostFetch<{ userId: string; bookId: number }>(
    `favourites/${bookId}`,
    undefined,
  );
}

export async function fetchFavourites(userId: string) {
  return await apiFetch<FavouriteEntry[]>(`users/${userId}/favourites`);
}

export async function deleteFavourite(bookId: number) {
  return await apiFetch(`favourites/${bookId}`, {
    options: { method: "DELETE", credentials: "include" },
  });
}
import { FavouriteEntry } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

export async function createFavourite(bookId: number) {
  return await apiPostFetch<{ userId: string; bookId: number }>(
    `favourites/${bookId}`,
    undefined,
  );
}

export async function fetchFavourites(cookie: string) {
  return await apiFetch<FavouriteEntry[]>("favourites", {
    options: { credentials: "include", headers: { cookie }, cache: "no-store" },
  });
}

export async function deleteFavourite(bookId: number) {
  return await apiFetch(`favourites/${bookId}`, {
    options: { method: "DELETE", credentials: "include" },
  });
}
