import { authClient } from "@/lib/auth-client";
import { type Book as BasicBook } from "$/database/schema/books";
import { type Comment as CommentRow } from "$/database/schema/comments";
import { type Discussion } from "$/database/schema/discussions";
import { type Agent } from "$/database/schema/agents";

// Auth types
export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];

// Book types
export type BookContributor = {
  author: string;
  role: string;
};

export type Book = BasicBook & {
  contributors: BookContributor[];
  genre: string[];
  domain: string;
};

export type Comment = Omit<CommentRow, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string | null;
  username: string | null;
};

// Agent  types
export { type Agent };

// Discussion & Comment types
export type DiscussionWithComments = Discussion & {
  comments: Comment[];
};

export { type Discussion };
export { type CreateDiscussion } from "../schemas";
