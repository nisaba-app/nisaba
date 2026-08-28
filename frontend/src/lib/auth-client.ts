import { inferAdditionalFields, adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "$/backend/src/lib/auth";
import { ac, admin, user } from "$/backend/src/lib/permissions";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    adminClient({ ac, roles: { admin, user } }),
  ],
  baseURL: "http://localhost:3001",
});
