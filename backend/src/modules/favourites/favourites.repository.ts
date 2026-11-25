import { db } from "@/database/db";
import { eq, and, count, inArray } from "drizzle-orm";
import {
  favourites,
  books,
  booksContributions,
  agents,
} from "@ft/shared/schema";

export const FavouritesRepository = {
  async addFavourite(userId: string, bookId: number) {
    const [row] = await db
      .insert(favourites)
      .values({ userId, bookId })
      .onConflictDoNothing()
      .returning();
    return row;
  },
  async deleteFavourite(userId: string, bookId: number) {
    const [row] = await db
      .delete(favourites)
      .where(and(eq(favourites.userId, userId), eq(favourites.bookId, bookId)))
      .returning();
    return row;
  },
  async getFavouritesByUserId(userId: string) {
    const rows = await db
      .select({
        bookId: favourites.bookId,
        id: books.id,
        title: books.title,
        localCoverPath: books.localCoverPath,
        externalCoverUrl: books.externalCoverUrl,
      })
      .from(favourites)
      .innerJoin(books, eq(favourites.bookId, books.id))
      .where(eq(favourites.userId, userId));

    if (rows.length === 0) return [];

    const contributions = await db
      .select({ bookId: booksContributions.bookId, author: agents.name })
      .from(booksContributions)
      .innerJoin(agents, eq(booksContributions.agentId, agents.id))
      .where(
        inArray(
          booksContributions.bookId,
          rows.map((row) => row.bookId),
        ),
      );

    return rows.map((row) => ({
      ...row,
      authors: contributions
        .filter((contribution) => contribution.bookId === row.bookId)
        .map((contribution) => contribution.author),
    }));
  },
  async countByBook(bookId: number) {
    const [row] = await db
      .select({ value: count() })
      .from(favourites)
      .where(eq(favourites.bookId, bookId));
    return Number(row?.value ?? 0);
  },
};
