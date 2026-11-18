import { db } from "../src/database/db";
import { getEnv } from "@ft/shared/secrets";
import { users } from "@ft/shared/schema";
import { eq } from "drizzle-orm";

// BETTER_AUTH_URL is the public URL used by Better Auth for redirects/cookies.
// Inside the backend container, `localhost` is not NGINX, so internal calls must
// use the Compose service URL instead.
const AUTH_URL = getEnv("BACKEND_CONTAINER_URL");

const SEED_USERS = [
  {
    email: "user1@test.local",
    password: "password",
    fullName: "Test User One",
    name: "testuser1",
    role: "user",
  },
  {
    email: "user2@test.local",
    password: "password",
    fullName: "Test User Two",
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
      await db
        .update(users)
        .set({ role: seed.role, emailVerified: true })
        .where(eq(users.email, seed.email));
      console.log(`Updated role to admin and emailVerified for: ${seed.email}`);
      continue;
    }

    const res = await fetch(`${AUTH_URL}/api/auth/sign-up/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: getEnv("APP_URL"),
      },
      body: JSON.stringify({
        email: seed.email,
        password: seed.password,
        fullName: seed.fullName,
        name: seed.name,
        callbackURL: getEnv("APP_URL"),
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`Failed to seed ${seed.email}: ${res.status} ${text}`);
      continue;
    }

    console.log(`Created user via sign-up: ${seed.email}`);

    await db
      .update(users)
      .set({ role: seed.role, emailVerified: true })
      .where(eq(users.email, seed.email));
    console.log(`Updated role and emailVerified for: ${seed.email}`);
  }
}
