import {
  Discussion,
  CreateDiscussion,
  Comment,
  DiscussionWithComments,
  DiscussionWithUser,
  CreateComment,
  DiscussionListParams,
} from "@/types";
import { apiFetch, apiPostFetch, apiPatchFetch } from "./fetch";
import { EditComment, EditDiscussion } from "@/schemas";

export async function fetchAllDiscussions(params: DiscussionListParams = {}) {
  const qs = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) qs.set(key, String(value));
  }
  const suffix = qs.size ? `?${qs}` : "";

  return await apiFetch<DiscussionWithUser[]>(`discussions/${suffix}`);
}

export async function fetchDiscussionById(discussionId: string) {
  return await apiFetch<DiscussionWithComments>(`discussions/${discussionId}`);
}

export async function fetchDiscussions(
  bookId: string,
  query?: URLSearchParams,
) {
  return await apiFetch<DiscussionWithUser[]>(`books/${bookId}/discussions`, {
    query,
  });
}

export async function fetchCommentsByDiscussionId(discussionId: string) {
  return await apiFetch<Comment[]>(`discussions/${discussionId}/comments`);
}

export async function createDiscussion(
  bookId: string | number,
  body: CreateDiscussion,
) {
  return await apiPostFetch<Discussion, CreateDiscussion>(
    `books/${bookId}/discussions`,
    body,
  );
}

export async function editDiscussion(
  discussionId: string | number,
  body: EditDiscussion,
) {
  return await apiPatchFetch<Discussion, EditDiscussion>(
    `discussions/${discussionId}`,
    body,
  );
}

export async function createComment(
  discussionId: string | number,
  parentId: number | null | string,
  body: CreateComment,
) {
  return await apiPostFetch<Comment, CreateComment>(
    `discussions/${discussionId}/comments`,
    {
      ...(parentId != null && { parentId }),
      ...body,
    },
  );
}

export async function editComment(
  commentId: string | number,
  body: EditComment,
) {
  return await apiPatchFetch<Comment, EditComment>(`comments/${commentId}`, {
    ...body,
  });
}

export async function deleteComment(commentId: string | number) {
  return await apiFetch<Comment>(`comments/${commentId}`, {
    options: {
      method: "DELETE",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
    },
  });
}

export async function hideComment(commentId: string | number) {
  return await apiPatchFetch<Comment>(`comments/${commentId}/hide`, {});
}
