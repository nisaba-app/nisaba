import {
  inferAdditionalFields,
  adminClient,
  twoFactorClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, admin, user } from "@ft/shared/access-control";
import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";

export const authClient = createAuthClient({
  plugins: [
    //inferAdditionalFields<typeof auth>(),
    inferAdditionalFields({ user: { fullName: { type: "string" } } }),
    adminClient({ ac, roles: { admin, user } }),
    twoFactorClient(),
  ],
  baseURL: process.env.APP_URL,
});

export const authClientServer = createAuthClient({
  plugins: [
    //inferAdditionalFields<typeof auth>(),
    inferAdditionalFields({ user: { fullName: { type: "string" } } }),
    adminClient({ ac, roles: { admin, user } }),
    twoFactorClient(),
  ],
  baseURL: process.env.BACKEND_CONTAINER_URL,
});

export async function getServerSession(headers: ReadonlyHeaders) {
  return await authClientServer.getSession({
    fetchOptions: {
      headers,
    },
  });
}

export async function listServerSessions(headers: ReadonlyHeaders) {
  return await authClientServer.listSessions({
    fetchOptions: {
      headers,
    },
  });
}

export async function listServerAccounts(headers: ReadonlyHeaders) {
  return await authClientServer.listAccounts({
    fetchOptions: {
      headers,
    },
  });
}
