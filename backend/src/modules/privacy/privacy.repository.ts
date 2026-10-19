import { db } from "@/database/db";
import { eq } from "drizzle-orm";
import {
  users,
  comments,
  discussions,
  books,
  favourites,
} from "../../../../packages/shared/src/database/schema";

export const privacyRepository = {
  async getProfile(userId: string) {
    const [profile] = await db
      .select({
        name: users.name,
        fullName: users.fullName,
        image: users.image,
        email: users.email,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId));

    return profile;
  },

  async getComments(userId: string) {
    const comment = await db
      .select({
        id: comments.id,
        discussionId: comments.discussionId,
        parentId: comments.parentId,
        content: comments.content,
        status: comments.status,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
      })
      .from(comments)
      .where(eq(comments.userId, userId));
    return comment;
  },

  async getDiscussions(userId: string) {
    const discussion = await db
      .select({
        id: discussions.id,
        title: discussions.title,
        bookId: discussions.bookId,
        createdAt: discussions.createdAt,
        updatedAt: discussions.updatedAt,
      })
      .from(discussions)
      .where(eq(discussions.userId, userId));
    return discussion;
  },

  async getFavourites(userId: string) {
    const favourite = await db
      .select({ bookId: favourites.bookId, title: books.title })
      .from(favourites)
      .innerJoin(books, eq(favourites.bookId, books.id))
      .where(eq(favourites.userId, userId));
    return favourite;
  },
};
