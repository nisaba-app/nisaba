import type { Roles } from "./index.ts";

const RESOURCES = ["comment", "discussion", "avatar", "rating"] as const;

const ACTIONS = [
  "create",
  "update",
  "update:own",
  "delete",
  "delete:own",
] as const;

type Resource = (typeof RESOURCES)[number];
type Action = (typeof ACTIONS)[number];
type BaseAction = Action extends `${infer B}:own` ? B : Action;

const PERMISSIONS: Record<Roles, Record<Resource, Action[]>> = {
  user: {
    comment: ["create", "update:own", "delete:own"],
    discussion: ["create", "update:own"],
    avatar: ["create", "delete:own"],
    rating: ["create", "update:own", "delete:own"],
  },
  admin: {
    comment: [...ACTIONS],
    discussion: [...ACTIONS],
    avatar: [...ACTIONS],
    rating: [...ACTIONS],
  },
};

export {
  RESOURCES,
  ACTIONS,
  PERMISSIONS,
  type Resource,
  type Action,
  type BaseAction,
};
