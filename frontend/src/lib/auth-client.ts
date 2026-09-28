import { inferAdditionalFields, adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
//import type { auth } from "$/lib/auth";
import { ac, admin, user } from "$/lib/access-control";
import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";

export const authClient = createAuthClient({
  plugins: [
    //inferAdditionalFields<typeof auth>(),
    inferAdditionalFields({ user: { fullName: { type: "string" } } }),
    adminClient({ ac, roles: { admin, user } }),
  ],
  baseURL: "http://localhost:3001",
});

export type AuthSession = typeof authClient.$Infer.Session;

export const authClientServer = createAuthClient({
  plugins: [
    //inferAdditionalFields<typeof auth>(),
    inferAdditionalFields({ user: { fullName: { type: "string" } } }),
    adminClient({ ac, roles: { admin, user } }),
  ],
  baseURL: "http://backend:3001",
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
