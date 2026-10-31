import { inferAdditionalFields, adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, admin, user } from "@ft/shared";
import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";

export const authClient = createAuthClient({
  plugins: [
    //inferAdditionalFields<typeof auth>(),
    inferAdditionalFields({ user: { fullName: { type: "string" } } }),
    adminClient({ ac, roles: { admin, user } }),
  ],
  baseURL: "http://localhost:3001",
});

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

export async function listServerAccounts(headers: ReadonlyHeaders) {
  return await authClientServer.listAccounts({
    fetchOptions: {
      headers,
    },
  });
}

export type Session = typeof authClient.$Infer.Session;

export type User = Session["user"];
