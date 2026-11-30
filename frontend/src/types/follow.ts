import { User } from "@ft/shared";

export type FollowStatus = {
  userId: string;
  isFollowing: boolean;
  followersCount: number;
  followingCount: number;
};

export type FollowUser = Pick<User, "id" | "name" | "fullName" | "image">;
