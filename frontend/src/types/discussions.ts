import type { Discussion } from "@ft/shared/schema";
import { UserProfile } from "./auth";
import { Comment } from "./comments";

export type DiscussionWithComments = Discussion & {
  comments: Comment[];
};

export type DiscussionWithUser = Omit<Discussion, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string | null;
  bookTitle: string;
  user: Pick<UserProfile, "name" | "image"> | null;
  commentCount: number;
};

export type Dicussion = {
  id: number;
  title: string;
};

export type DiscussionListParams = {
  page?: number;
  pageSize?: number;
  by?: "createdAt" | "commentCount";
  dir?: "asc" | "desc";
  createdAtMin?: string;
};

export { type Discussion };

export { type CreateDiscussion } from "../schemas";
