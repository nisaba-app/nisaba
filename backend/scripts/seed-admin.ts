import fs from "node:fs";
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

const ADMIN_EMAIL = getEnv("ADMIN_EMAIL");
const ADMIN_NAME = getEnv("ADMIN_NAME");
const ADMIN_FULLNAME = getEnv("ADMIN_FULLNAME");
const ADMIN_ROLE = getEnv("ADMIN_ROLE");
const ADMIN_PASSWORD_FILE = getEnv("ADMIN_PASSWORD_FILE");
let adminPassword: string;
try {
  if (!fs.existsSync(ADMIN_PASSWORD_FILE)) {
    console.error(`Admin password file not found: ${ADMIN_PASSWORD_FILE}`);
    process.exit(1);
  }
  adminPassword = fs.readFileSync(ADMIN_PASSWORD_FILE, "utf-8").trim();
  if (!adminPassword) {
    console.error(`Admin password file is empty: ${ADMIN_PASSWORD_FILE}`);
    process.exit(1);
  }
} catch (e) {
  console.error(`Failed to read admin password file: ${ADMIN_PASSWORD_FILE}`);
  process.exit(1);
}

const AUTH_URL = getEnv("BETTER_AUTH_URL");

export async function main() {
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, ADMIN_EMAIL));

  if (existing.length > 0) {
    console.log(`Admin exists (${ADMIN_EMAIL}), ensuring role = ${ADMIN_ROLE}`);
    await db
      .update(users)
      .set({ role: ADMIN_ROLE, emailVerified: true })
      .where(eq(users.email, ADMIN_EMAIL));
    return;
  }

  const res = await fetch(`${AUTH_URL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: getEnv("FRONTEND_URL"),
    },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: adminPassword,
      fullName: ADMIN_FULLNAME,
      name: ADMIN_NAME,
      callbackURL: getEnv("FRONTEND_URL"),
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
    .set({ role: ADMIN_ROLE, emailVerified: true })
    .where(eq(users.email, ADMIN_EMAIL));
  console.log(`Updated role to admin and emailVerified for: ${ADMIN_EMAIL}`);
}
