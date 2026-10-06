import {
  Discussion,
  CreateDiscussion,
  Comment,
  DiscussionWithComments,
} from "@/types";
import { apiFetch, apiPostFetch } from "./fetch";

// Get one discussion by its id
export async function fetchDiscussionById(discussionId: string) {
  return await apiFetch<DiscussionWithComments>(
    `discussions/${discussionId}`,
    {},
  );
}

// Get all discussions from a single book
export async function fetchDiscussions(
  bookId: string,
  query?: URLSearchParams,
) {
  const { data, error } = await apiFetch<Discussion[]>(
    `books/${bookId}/discussions`,
    { query },
  );
  return await apiFetch<Discussion[]>(`books/${bookId}/discussions`, { query });
}

// Get all comments from a single discussion
export async function fetchCommentsByDiscussionId(discussionId: string) {
  return await apiFetch<Comment[]>(`discussions/${discussionId}/comments`);
}

// Post new discussion
export async function createDiscussion(
  bookId: string | number,
  body: CreateDiscussion,
) {
  return await apiPostFetch<Discussion, CreateDiscussion>(
    `books/${bookId}/discussions`,
    body,
  );
}
