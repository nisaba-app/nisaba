import type { CommentRow, DiscussionRow } from "../database-schemas";
import type { Serialized } from "./serialized";

export type Discussion = Serialized<DiscussionRow>;

export type Comment = Serialized<CommentRow> & {
  username: string | null;
};

export type DiscussionWithComments = Discussion & {
  comments: Comment[];
};
