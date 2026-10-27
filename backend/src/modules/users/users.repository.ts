import { db } from "@/database/db";
import { users, type userSelect } from "@ft/shared/schema";
import { eq, count } from "drizzle-orm";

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
  async countUsers() {
    const [result] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "user"));
    return result?.count || 0;
  },
  async countAdmins() {
    const [result] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "admin"));
    return result?.count || 0;
  },
  async countVerified() {
    const [result] = await db
      .select({ verified: count() })
      .from(users)
      .where(eq(users.emailVerified, true));
    return result?.verified || 0;
  },
  async countBanned() {
    const [result] = await db
      .select({ banned: count() })
      .from(users)
      .where(eq(users.banned, true));
    return result?.banned || 0;
  },
};
