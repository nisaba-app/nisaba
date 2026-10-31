import type { Role } from "./index.ts";

export const RESOURCES = ["comment", "discussion", "avatar"] as const;

export const ACTIONS = [
  "create",
  "update",
  "update:own",
  "delete",
  "delete:own",
] as const;

export type Resource = (typeof RESOURCES)[number];
export type Action = (typeof ACTIONS)[number];
export type BaseAction = Action extends `${infer B}:own` ? B : Action;

export const PERMISSIONS: Record<Role, Record<Resource, Action[]>> = {
  user: {
    comment: ["create", "update:own", "delete:own"],
    discussion: ["create", "update:own"],
    avatar: ["create", "delete:own"],
  },
  admin: {
    comment: [...ACTIONS],
    discussion: [...ACTIONS],
    avatar: [...ACTIONS],
  },
};
