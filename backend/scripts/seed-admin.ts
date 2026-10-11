// -----------------------------------------------------------------------------
// Admin Bootstrap Seed
//
// Creates the first administrator account. Deliberately a separate, explicit
// operation rather than an incidental side effect of every app start:
//
// Run it as a one-off container:
//   make seed-admin
// or directly:
//   npm run seed:admin --workspace @ft/backend
//
// Idempotent
// -----------------------------------------------------------------------------
import { eq } from "drizzle-orm";
import { readFileSync } from "node:fs";
import { db } from "../src/database/db";
import { users } from "@ft/shared/schema";

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing critical environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string, fallback: string): string {
  return process.env[key] || fallback;
}

function readSecretFile(path: string): string {
  const value = readFileSync(path, "utf8").trim();
  if (!value) {
    throw new Error(`❌ Secret file '${path}' is empty`);
  }
  return value;
}

export async function main() {
  const email = getEnv("ADMIN_EMAIL");
  const name = optionalEnv("ADMIN_NAME", "Admin");
  const fullName = optionalEnv("ADMIN_FULLNAME", name);
  const role = optionalEnv("ADMIN_ROLE", "admin");
  const password = readSecretFile(getEnv("ADMIN_PASSWORD_FILE"));
  const authUrl = getEnv("BETTER_AUTH_URL");
  const origin = optionalEnv("FRONTEND_URL", "http://localhost:3000");

  // Idempotency gate: an existing admin is left exactly as it is.
  const existing = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.email, email));

  if (existing.length > 0) {
    console.log(`[seed:admin] '${email}' already exists — nothing to do.`);
    return;
  }

  const res = await fetch(`${authUrl}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
    },
    body: JSON.stringify({ email, password, fullName, name }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[seed:admin] sign-up failed: ${res.status} ${text}`);
  }
  console.log(`[seed:admin] created '${email}'`);

  // Sign-up produces a regular account; promote it and mark it verified so the
  // admin never has to walk the email-verification flow.
  await db
    .update(users)
    .set({ role, emailVerified: true })
    .where(eq(users.email, email));

  console.log(`[seed:admin] promoted '${email}' to role '${role}'`);
}

main()
  .then(() => process.exit(0))
  .catch((err: unknown) => {
    console.error("[seed:admin] FAILED:", err);
    process.exit(1);
  });
