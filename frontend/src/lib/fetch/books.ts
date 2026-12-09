import { Book } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

// Get one book by its id
export async function fetchBook(id: string | number) {
  return await apiFetch<Book>(`books/${id}`);
}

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

// Register one download of a book (EPUB); returns the new download count.
export async function registerBookDownload(id: number) {
  return await apiPostFetch<{ pgDownloadCount: number }>(
    `books/${id}/downloads`,
    undefined,
  );
}
