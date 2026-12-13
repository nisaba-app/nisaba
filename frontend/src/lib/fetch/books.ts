import { Book } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

export async function fetchBook(id: string | number) {
  return await apiFetch<Book>(`books/${id}`);
}

export async function fetchBooks(
  query?: URLSearchParams,
  init?: { signal?: AbortSignal },
) {
  return await apiFetch<Book[]>("books", {
    query,
    options: init?.signal ? { signal: init.signal } : undefined,
  });
}

export async function registerBookDownload(id: number) {
  return await apiPostFetch<{ pgDownloadCount: number }>(
    `books/${id}/downloads`,
    undefined,
  );
}
