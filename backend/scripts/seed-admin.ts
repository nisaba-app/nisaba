import fs from "node:fs";
import { db } from "../src/database/db";
import { users } from "../src/database/schema";
import { eq } from "drizzle-orm";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@test.local";
const ADMIN_NAME = process.env.ADMIN_NAME || "testadmin";
const ADMIN_FULLNAME = process.env.ADMIN_FULLNAME || "Test Admin";
const ADMIN_ROLE = process.env.ADMIN_ROLE || "admin";
const ADMIN_PASSWORD_FILE = process.env.ADMIN_PASSWORD_FILE || "/run/secrets/admin_password";
let adminPassword = "password";
try {
  if (fs.existsSync(ADMIN_PASSWORD_FILE)) {
    adminPassword = fs.readFileSync(ADMIN_PASSWORD_FILE, "utf-8").trim();
  }
} catch {
  // fallback
}

const AUTH_URL = process.env.BETTER_AUTH_URL || "http://localhost:3001";

export async function main() {
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, ADMIN_EMAIL));

  if (existing.length > 0) {
    console.log(`Admin exists (${ADMIN_EMAIL}), ensuring role = ${ADMIN_ROLE}`);
    await db
      .update(users)
      .set({ role: ADMIN_ROLE })
      .where(eq(users.email, ADMIN_EMAIL));
    return;
  }

  const res = await fetch(`${AUTH_URL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: process.env.FRONTEND_URL || "http://localhost:3000",
    },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: adminPassword,
      fullName: ADMIN_FULLNAME,
      name: ADMIN_NAME,
      callbackURL: "http://localhost:3000",
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`Failed to seed admin: ${res.status} ${text}`);
    return;
  }

  console.log(`Admin created via sign-up: ${ADMIN_EMAIL}`);

  await db
    .update(users)
    .set({ role: ADMIN_ROLE })
    .where(eq(users.email, ADMIN_EMAIL));
  console.log(`Updated role to admin for: ${ADMIN_EMAIL}`);
}


