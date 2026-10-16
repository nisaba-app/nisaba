import { db } from "@/database/db";
import { eq, and, count } from "drizzle-orm";
import { favourites, books } from "@ft/shared/schema";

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
    return await db
      .select({
        bookId: favourites.bookId,
        id: books.id,
        title: books.title,
      })
      .from(favourites)
      .innerJoin(books, eq(favourites.bookId, books.id))
      .where(eq(favourites.userId, userId));
  },
  async countByBook(bookId: number) {
    const [row] = await db
      .select({ value: count() })
      .from(favourites)
      .where(eq(favourites.bookId, bookId));
    return Number(row?.value ?? 0);
  },
};
