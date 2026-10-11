// WARNING: First role will be used as default role
export const ROLES = ["user", "admin"] as const;
export type Roles = (typeof ROLES)[number];
