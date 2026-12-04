import { db } from "@/database/db";
import { ratings, type RatingsInsert } from "@ft/shared/schema";
import { eq, and } from "drizzle-orm";
import { booksRepository } from "../books/books.repository";

async function updateAverageRating(bookId: number) {
  const bookRatings = await db
    .select()
    .from(ratings)
    .where(eq(ratings.bookId, bookId));

  const ratingTotal = bookRatings.reduce((acc, curr) => acc + curr.rating, 0);

  await booksRepository.update(bookId, {
    ratingTotal,
    ratingCount: bookRatings.length,
  });
}

export const ratingsRepository = {
  async getById(id: number) {
    const [row] = await db
      .select()
      .from(ratings)
      .where(eq(ratings.id, id))
      .limit(1);
    return row;
  },

  async getRating(userId: string, bookId: number) {
    const [row] = await db
      .select()
      .from(ratings)
      .where(and(eq(ratings.userId, userId), eq(ratings.bookId, bookId)))
      .limit(1);
    return row;
  },

  async insert(values: RatingsInsert) {
    const [row] = await db.insert(ratings).values(values).returning();
    if (row) {
      await updateAverageRating(row.bookId);
    }
    return row;
  },

  async delete(id: number) {
    const [row] = await db
      .delete(ratings)
      .where(eq(ratings.id, id))
      .returning();
    if (row) {
      await updateAverageRating(row.bookId);
    }
    return row;
  },

  async update(id: number, values: Partial<Omit<RatingsInsert, "id">>) {
    const [row] = await db
      .update(ratings)
      .set(values)
      .where(eq(ratings.id, id))
      .returning();
    if (row) {
      await updateAverageRating(row.bookId);
    }
    return row;
  },
};
