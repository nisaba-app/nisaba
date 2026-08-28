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
import { admin as adminPlugin } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../database/db";
import { sendEmail } from "../mail/nodemailer";
import {
  emailVerificationTemplate,
  resetPasswordTemplate,
} from "../mail/templates";
import { ac, admin, user } from "./access-control";
import { ROLES } from "@/config";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", usePlural: true }),
  trustedOrigins: [process.env.FRONTEND_URL || "http://localhost:3000"],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    // Required by admin plugin if `requireEmailVerification` set to `true`:
    /*  customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
      ...coreFields,
      // Admin plugin fields (in schema order)
      role: "user", // or your configured defaultRole
      banned: false,
      banReason: null,
      banExpires: null,
      ...additionalFields,
      id,
    }), */
    minPasswordLength: 3,
    sendResetPassword: async ({ user, url, token }, request) => {
      void sendEmail(resetPasswordTemplate(user.email, url));
    },
  },
  emailVerification: {
    sendOnSignUp: false,
    sendVerificationEmail: async ({ user, url, token }, request) => {
      void sendEmail(emailVerificationTemplate(user.email, url));
    },
  },
  user: {
    additionalFields: {
      fullName: {
        type: "string",
        required: true,
      },
      role: {
        type: [...ROLES],
        required: true,
        defaultValue: ROLES[0],
        input: false,
      },
    },
  },
  plugins: [adminPlugin({ ac, roles: { admin, user } })],
});
