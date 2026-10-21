import { db } from "@/database/db";
import { eq } from "drizzle-orm";
import {
  users,
  comments,
  discussions,
  books,
  favourites,
  sessions,
  messages,
  accounts,
} from "@ft/shared/schema";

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

  async getSession(userId: string) {
    const ownSession = await db
      .select({
        ipAddress: sessions.ipAddress,
        userAgent: sessions.userAgent,
        createdAt: sessions.createdAt,
        updatedAt: sessions.updatedAt,
      })
      .from(sessions)
      .where(eq(sessions.userId, userId));
    return ownSession;
  },

  async getMessages(userId: string) {
    const message = await db
      .select({
        converationId: messages.conversationId,
        text: messages.text,
      })
      .from(messages)
      .where(eq(messages.senderId, userId));
  },

  async getAccounts(userId: string) {
    const account = await db
      .select({
        providerId: accounts.providerId,
        createdAt: accounts.createdAt,
      })
      .from(accounts)
      .where(eq(accounts.id, userId));
  },
};
