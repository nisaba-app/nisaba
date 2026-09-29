import { Book } from "@/types";
import { apiFetch } from "./fetch";

// Get one book by its id
export async function fetchBook(id: string) {
  return await apiFetch<Book[]>("books", {
    query: new URLSearchParams({ id }),
  });
}

// Get all books filtered by query params
export async function fetchBooks(query?: URLSearchParams) {
  return await apiFetch<Book[]>("books", { query });
}
