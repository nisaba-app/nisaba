import { db } from "@/database/db";
import { users, type userSelect } from "@ft/shared/schema";
import { eq } from "drizzle-orm";

export const userRepository = {
  async getById(
    id: string,
  ): Promise<Pick<userSelect, "id" | "name" | "image"> | undefined> {
    const [row] = await db
      .select({ id: users.id, name: users.name, image: users.image })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row;
  },
};
