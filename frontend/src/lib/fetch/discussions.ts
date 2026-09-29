import { Discussion, CreateDiscussion, Comment } from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

// Get one discussion by its id
export async function fetchDiscussion(discussionId: string) {
  return await apiFetch<Discussion>(`discussions/${discussionId}`);
}

// Get all discussions from a single book
export async function fetchDiscussions(bookId: string) {
  return await apiFetch<Discussion[]>(`books/${bookId}/discussions`);
}

// Get all comments from a single discussion
export async function fetchComments(discussionId: string) {
  return await apiFetch<Comment[]>(`discussions/${discussionId}/comments`);
}

/*
  body: JSON.stringify({
    title: body.title,
    comment: { content: body.comment },
  })
*/

export async function createDiscussion(bookId: number, body: CreateDiscussion) {
  return await apiPostFetch<Discussion, CreateDiscussion>(
    `books/${bookId}/discussions`,
    body,
  );
}
