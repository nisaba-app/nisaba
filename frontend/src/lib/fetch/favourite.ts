import { FavouriteEntry } from "@ft/shared";
import { apiFetch, apiPostFetch } from "./fetch";

export async function createFavourite(bookId: number) {
  return await apiPostFetch<{ userId: string; bookId: number }>(
    `favourites/${bookId}`,
    undefined,
  );
}

export async function fetchFavourites(userId: string) {
  return await apiFetch<FavouriteEntry[]>(`users/${userId}/favourites`, {
    options: { cache: "no-store" },
  });
}

export async function deleteFavourite(bookId: number) {
  return await apiFetch(`favourites/${bookId}`, {
    options: { method: "DELETE", credentials: "include" },
  });
}
