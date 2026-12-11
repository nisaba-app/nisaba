// -----------------------------------------------------------------------------
// Auth Configuration
//
// Central better-auth server instance. Creates the auth object that the rest
// of the codebase consumes for authentication, session management, and user
// CRUD via the internal adapter.
//
// Database:
//   Uses the Drizzle adapter with PostgreSQL. The adapter manages the following
//   tables automatically: users, sessions, accounts, verifications.
//   Table names are pluralized (usePlural: true).
//
// Authentication:
//   Email-and-password auth is enabled with a minimum password length of 3.
//   Passwords are hashed automatically by better-auth before storage.
//
// User Model Extensions:
//   The base User model (id, name, email, emailVerified, image, createdAt,
//   updatedAt) is extended with:
//     - full_name: string, required — user's display name
//     - role: "user" | "admin", required, defaults to "user" — authorization
//       role. The `input: false` flag prevents clients from setting it during
//       sign-up; it must be assigned server-side.
//
// HTTP Endpoints (served via toNodeHandler in app.ts):
//   POST /api/auth/sign-up/email     → register with email/password
//   POST /api/auth/sign-in/email     → sign in with email/password
//   GET  /api/auth/get-session       → retrieve current session + user
//   POST /api/auth/sign-out          → destroy session
//   POST /api/auth/update-user       → update user profile fields
//   POST /api/auth/change-password   → change password (requires session)
//   POST /api/auth/delete-user       → request account deletion
//   ...additional endpoints for email verification, OAuth callbacks, etc.
//
// Consumed by:
//   - app.ts                    → mounts HTTP handler on /api/auth/*splat
//   - authorization.ts          → validates sessions via auth.api.getSession
//   - users.repository.ts       → delegates user CRUD via auth.$context.internalAdapter
//   - express.d.ts              → augments Request with typed session property
//   - frontend auth-client.ts   → type reference for inferAdditionalFields
//
// Types exported (via typeof inference):
//   auth.$Infer.Session.user    → User type including additionalFields
//   auth.$Infer.Session.session → Session type
//   typeof auth                 → used by frontend auth-client for type inference
// -----------------------------------------------------------------------------

import { betterAuth } from "better-auth";
import {
  admin as adminPlugin,
  genericOAuth,
  twoFactor,
} from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../database/db";
import { sendEmail } from "../mail/nodemailer";
import {
  deleteAccountTemplate,
  emailVerificationTemplate,
  resetPasswordTemplate,
} from "../mail/templates";
import { ac, admin, user } from "@ft/shared/access-control";
import { conversations } from "@ft/shared/schema";
import { and, isNull } from "drizzle-orm";
import { getAllowedOrigins, getEnv, getSecret } from "@ft/shared/secrets";

export const auth = betterAuth({
  secret: getSecret("BETTER_AUTH_SECRET"),
  baseURL: getEnv("BETTER_AUTH_URL"),
  database: drizzleAdapter(db, { provider: "pg", usePlural: true }),
  trustedOrigins: getAllowedOrigins(),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 3,
    autoSignIn: true,
    requireEmailVerification: true,
    // Required by admin plugin if `requireEmailVerification` set to `true`:
    customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
      ...coreFields,
      role: "user",
      banned: false,
      banReason: null,
      banExpires: null,
      ...additionalFields,
      id,
    }),
    sendResetPassword: async ({ user, url, token }, request) => {
      void sendEmail(resetPasswordTemplate(user.email, url));
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url, token }, request) => {
      void sendEmail(emailVerificationTemplate(user.email, url, user.name));
    },
  },
  socialProviders: {
    google: {
      prompt: "select_account",
      clientId: getEnv("GOOGLE_CLIENT_ID"),
      clientSecret: getSecret("GOOGLE_CLIENT_SECRET"),
      mapProfileToUser: (profile) => {
        return {
          name: profile.email.slice(0, profile.email.indexOf("@")),
          fullName: profile.given_name + " " + profile.family_name,
        };
      },
    },
  },
  user: {
    additionalFields: {
      fullName: {
        type: "string",
        required: true,
      },
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url, token }, request) => {
        void sendEmail(deleteAccountTemplate(user.email, url, user.name));
      },
      afterDelete: async () => {
        await db
          .delete(conversations)
          .where(
            and(isNull(conversations.userId), isNull(conversations.partnerId)),
          );
      },
    },
  },
  plugins: [
    twoFactor({
      issuer: process.env.PAGE_TITLE,
      totpOptions: { digits: 6, period: 30 },
    }),
    adminPlugin({ ac, roles: { admin, user } }),
    genericOAuth({
      config: [
        {
          providerId: "42",
          clientId: getEnv("FORTYTWO_CLIENT_ID"),
          clientSecret: getSecret("FORTYTWO_CLIENT_SECRET"),
          authorizationUrl: "https://api.intra.42.fr/oauth/authorize",
          tokenUrl: "https://api.intra.42.fr/oauth/token",
          userInfoUrl: "https://api.intra.42.fr/v2/me",
          scopes: ["public", "profile"],
          getUserInfo: async (token) => {
            const response = await fetch("https://api.intra.42.fr/v2/me", {
              headers: { Authorization: `Bearer ${token.accessToken}` },
            });
            if (!response.ok) return null;
            const profile = await response.json();
            return {
              id: String(profile.id),
              email: profile.email,
              emailVerified: true,
              name: profile.login,
              image: "/42avatar.png",
              fullName: profile.displayname,
            };
          },
          mapProfileToUser: (profile) => ({ fullName: profile.fullName }),
        },
      ],
    }),
  ],
});
