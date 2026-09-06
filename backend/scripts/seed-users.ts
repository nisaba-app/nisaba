import { db } from "../src/database/db";
import { users } from "../src/database/schema";
import { eq } from "drizzle-orm";

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing critical environment variable: ${key}`);
  }
  return value;
}

const AUTH_URL = getEnv("BETTER_AUTH_URL");

const SEED_USERS = [
  {
    email: "user1@test.local",
    password: "password",
    fullName: "Test User Two",
    name: "testuser2",
    role: "user",
  },
  {
    email: "user2@test.local",
    password: "password",
    fullName: "Test User One",
    name: "testuser1",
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
        Origin: getEnv("FRONTEND_URL"),
      },
      body: JSON.stringify({
        email: seed.email,
        password: seed.password,
        fullName: seed.fullName,
        name: seed.name,
        callbackURL: getEnv("FRONTEND_URL"),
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


