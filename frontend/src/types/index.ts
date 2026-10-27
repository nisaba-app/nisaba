import { authClient } from "@/lib/auth-client";
import type {
  Agent as BasicAgent,
  Book as BasicBook,
  Comment as CommentRow,
  Discussion,
} from "@ft/shared/schema";

// Auth types
export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];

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
