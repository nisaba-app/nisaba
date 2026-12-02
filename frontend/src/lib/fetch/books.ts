import { Book } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

// POR HACER:
// La función fetchBook devuelve un array. Debería devolver un elemento o un error 404 si no hay ninguno

// Get one book by its id
export async function fetchBook(id: string | number) {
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

// Register one download of a book (EPUB); returns the new download count.
export async function registerBookDownload(id: number) {
  return await apiPostFetch<{ pgDownloadCount: number }>(
    `books/${id}/downloads`,
    undefined,
  );
}
