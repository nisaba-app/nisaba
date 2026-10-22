import { db } from "@/database/db";
import { eq, count, and } from "drizzle-orm";
import { followers, users } from "@ft/shared/schema";

export const FollowersRepository = {
  async userExits(userId: string): Promise<boolean> {
    const [row] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return Boolean(row);
  },
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [row] = await db
      .select({ followerId: followers.followerId })
      .from(followers)
      .where(
        and(
          eq(followers.followerId, followerId),
          eq(followers.followingId, followingId),
        ),
      )
      .limit(1);
    return Boolean(row);
  },
  async addFollow(followingId: string, followerId: string) {
    const [row] = await db
      .insert(followers)
      .values({ followerId, followingId })
      .onConflictDoNothing()
      .returning();
    return row;
  },
  async deleteFollow(followingId: string, followerId: string) {
    const [row] = await db
      .delete(followers)
      .where(
        and(
          eq(followers.followingId, followingId),
          eq(followers.followerId, followerId),
        ),
      )
      .returning();
    return row;
  },
  async countFollowing(userId: string): Promise<number> {
    const [row] = await db
      .select({ value: count() })
      .from(followers)
      .where(eq(followers.followerId, userId));
    return Number(row?.value ?? 0);
  },
  async countFollowers(userId: string): Promise<number> {
    const [row] = await db
      .select({ value: count() })
      .from(followers)
      .where(eq(followers.followingId, userId));
    return Number(row?.value ?? 0);
  },
  async listFollowers(userId: string) {
    return db
      .select({
        id: users.id,
        name: users.name,
        fullName: users.fullName,
        image: users.image,
      })
      .from(followers)
      .innerJoin(users, eq(users.id, followers.followerId))
      .where(eq(followers.followingId, userId));
  },
  async listFollowing(userId: string) {
    return db
      .select({
        id: users.id,
        name: users.name,
        fullName: users.fullName,
        image: users.image,
      })
      .from(followers)
      .innerJoin(users, eq(users.id, followers.followingId))
      .where(eq(followers.followerId, userId));
  },
};
