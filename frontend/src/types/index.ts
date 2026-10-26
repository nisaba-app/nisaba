import { authClient } from "@/lib/auth-client";
import type {
  Agent as BasicAgent,
  Book as BasicBook,
  Comment as CommentRow,
  Conversations,
  Discussion,
} from "@ft/shared/schema";

export type ConversationWithPartner = Conversations & {
  userName: string | null;
  partnerName: string | null;
};

export type FavouriteEntry = {
  bookId: number;
  id: number;
  title: string;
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

export type AgentBooksCover = {
  title: string;
  cover: string;
  id: number;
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

export type Comment = Omit<CommentRow, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string | null;
  username: string | null;
};

// Agent  types
export type Agent = BasicAgent & {
  titles: string[];
  booksCover: AgentBooksCover[];
};

export type AgentBioProps = {
  externalUrls: string[] | null;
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

export type FollowUser = {
  id: string;
  name: string;
  fullname: string;
  image: string | null;
};
export { type Discussion };
export { type CreateDiscussion } from "../schemas";

export type UsersStats = {
  total: number;
  totalUsers: number;
  totalAdmins: number;
  verified: number;
  notVerified: number;
  banned: number;
};
