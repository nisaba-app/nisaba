import {
  inferAdditionalFields,
  adminClient,
  twoFactorClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, admin, user } from "@ft/shared/access-control";

// No baseURL: the browser always talks to the origin that served the page.
// This keeps every configured hostname working without inlining a build-time
// public URL into the client bundle.
export const authClient = createAuthClient({
  plugins: [
    //inferAdditionalFields<typeof auth>(),
    inferAdditionalFields({ user: { fullName: { type: "string" } } }),
    adminClient({ ac, roles: { admin, user } }),
    twoFactorClient(),
  ],
});
