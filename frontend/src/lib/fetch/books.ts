import { Book } from "@ft/shared";
import { apiFetch } from "./fetch";

// Get one book by its id
export async function fetchBook(id: string) {
  return await apiFetch<Book>(`books/${id}`);
}

// Get all books filtered by query params
// export async function fetchBooks(query?: URLSearchParams) {
//   return await apiFetch<Book[]>("books", { query });
// }

// fetch book with abort signal
export async function fetchBooks(
  query?: URLSearchParams,
  init?: { signal?: AbortSignal },
) {
  return await apiFetch<Book[]>("books", {
    query,
    options: init?.signal ? { signal: init.signal } : undefined,
  });
}
