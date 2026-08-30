import { inferAdditionalFields, adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "$/lib/auth";
import { ac, admin, user } from "$/lib/access-control";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    adminClient({ ac, roles: { admin, user } }),
  ],
  baseURL: "http://localhost:3001",
});
