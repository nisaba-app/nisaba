import { db } from "../../database/db";
import { discussions } from "../../database/schema";
import type { discussionInsert, discussionSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";
import { createBaseRepository } from "../../lib/repository/base";

type DiscussionId = discussionSelect["id"];
type DiscussionUpdate = Partial<Omit<discussionInsert, "id" | "createdAt">>;

const base = createBaseRepository(discussions);

export const discussionsRepository = {
  ...base,
  async getByBookId(bookId: number): Promise<discussionSelect[]> {
    const [rows] = await db
      .select()
      .from(discussions)
      .where(eq(discussions.book_id, bookId));
    return rows;
  },

  //TODO: need to change to text id
  async getByUserId(userId: string): Promise<discussionSelect[]> {
    const [rows] = await db
      .select()
      .from(discussions)
      .where(eq(discussions.user_id, userId));
    return rows;
  },
};
