import type { Comment as CommentRow } from "@ft/shared/schema";
import { User } from "./auth";

export type Comment = CommentRow & {
  user: Pick<User, "id" | "name" | "fullName" | "image">;
};

export type CommentWithReplies = Comment & {
  replies: CommentWithReplies[];
};

export { type CreateComment } from "../schemas";
