import type { auth } from "../lib/auth";

const PERMISSIONS = {
  user: ["read", "create"],
  admin: ["read", "create", "update", "delete"],
};

type User = typeof auth.$Infer.Session.user;

export function isAuthorized(user: User, action: string) {
  return PERMISSIONS[user.role].includes(action);
}
