import { Rating } from "@/types";
import { apiFetch, apiPostFetch, apiPatchFetch } from "./fetch";
import { CreateRating } from "@/schemas";

export async function fetchRating(bookId: string | number) {
  return await apiFetch<Rating | null>(`books/${bookId}/ratings`, {
    options: { credentials: "include" },
  });
}

export async function createRating(
  bookId: string | number,
  body: CreateRating,
) {
  return await apiPostFetch<Rating>(`books/${bookId}/ratings`, body);
}

export async function updateRating(
  bookId: string | number,
  ratingId: string | number,
  body: CreateRating,
) {
  return await apiPatchFetch<Rating>(
    `books/${bookId}/ratings/${ratingId}`,
    body,
  );
}

export async function deleteRating(
  bookId: string | number,
  ratingId: string | number,
) {
  return await apiFetch<Rating>(`books/${bookId}/ratings/${ratingId}`, {
    options: { method: "DELETE", credentials: "include" },
  });
}
