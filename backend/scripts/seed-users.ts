import { db } from "../src/database/db";
import { users } from "../src/database/schema";
import { eq } from "drizzle-orm";

const AUTH_URL = process.env.BETTER_AUTH_URL || "http://localhost:3001";

const SEED_USERS = [
  {
    email: "user1@test.local",
    password: "password",
    fullName: "Test User",
    name: "testuser2",
    role: "user",
  },
  {
    email: "user2@test.local",
    password: "password",
    fullName: "Test User",
    name: "testuser2",
    role: "user",
  },
];

export async function main() {
  for (const seed of SEED_USERS) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, seed.email));

    if (existing.length > 0) {
      console.log(`Skipping existing user: ${seed.email}`);
      if (seed.role === "admin") {
        await db
          .update(users)
          .set({ role: seed.role })
          .where(eq(users.email, seed.email));
        console.log(`Updated role to admin for: ${seed.email}`);
      }
      continue;
    }

    const res = await fetch(`${AUTH_URL}/api/auth/sign-up/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: process.env.FRONTEND_URL || "http://localhost:3000",
      },
      body: JSON.stringify({
        email: seed.email,
        password: seed.password,
        fullName: seed.fullName,
        name: seed.name,
        callbackURL: "http://localhost:3000",
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`Failed to seed ${seed.email}: ${res.status} ${text}`);
      continue;
    }

    console.log(`Created user via sign-up: ${seed.email}`);

    if (seed.role === "admin") {
      await db
        .update(users)
        .set({ role: seed.role })
        .where(eq(users.email, seed.email));
      console.log(`Updated role to admin for: ${seed.email}`);
    }
  }
}


