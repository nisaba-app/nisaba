import { authClient } from "@/lib/auth-client";
import type {
  Agent as BasicAgent,
  Book as BasicBook,
  Comment as CommentRow,
  Discussion,
  RatingsSelect as Rating,
} from "@ft/shared/schema";

export type ConversationWithPartner = {
  id: number;
  userId: string | null;
  partnerId: string | null;
  userName: string | null;
  userImage: string | null;
  partnerName: string | null;
  partnerImage: string | null;
  lastMessageText: string | null;
  lastMessageId: number | null;
  lastMessageSenderId: string | null;
  unreadCount: number;
};

export type FavouriteEntry = {
  bookId: number;
  id: number;
  title: string;
  localCoverPath: string | null;
  externalCoverUrl: string | null;
  authors: string[];
};

// Auth types
export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];
export type UserProfile = {
  id: string;
  name: string;
  image: string | null;
};

// Book types
export type BookContributor = {
  author: string;
  role: string;
  agentId?: number;
};

export type Book = BasicBook & {
  contributors: BookContributor[];
  genre: string[];
  domain: string;
  discussionCount?: number;
  topics?: string[];
  formats?: Array<{ mimeType: string; fileUrl: string }>;
  favouritesCount?: number;
};

// Agent  types
export type Agent = BasicAgent & {
  titles: string[];
  booksCover: Array<{ id: number; title: string; cover: string }>;
};

export type WikipediaSummary = {
  title?: string;
  extract?: string;
  content_urls?: {
    desktop?: {
      page?: string;
    };
  };
  thumbnail?: {
    source?: string;
  };
};

// Discussion & Comment types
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

export type Comment = CommentRow & {
  user: Pick<User, "id" | "name" | "fullName" | "image">;
};

export type CommentWithReplies = Comment & {
  replies: CommentWithReplies[];
};

export type Dicussion = {
  id: number;
  title: string;
};

export type FollowStatus = {
  userId: string;
  isFollowing: boolean;
  followersCount: number;
  followingCount: number;
};

export type FollowUser = Pick<User, "id" | "name" | "fullName" | "image">;
export { type Discussion };
export { type CreateDiscussion } from "../schemas";
export { type CreateComment } from "../schemas";

export type UsersStats = {
  total: number;
  totalUsers: number;
  totalAdmins: number;
  verified: number;
  notVerified: number;
  banned: number;
};

export { type Rating };

export type DiscussionListParams = {
  page?: number;
  pageSize?: number;
  by?: "createdAt" | "commentCount";
  dir?: "asc" | "desc";
  createdAtMin?: string;
};
