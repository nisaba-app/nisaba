import { authClient } from "@/lib/auth-client";

export type Session = typeof authClient.$Infer.Session;

export type User = Session["user"];

export type UserProfile = {
  id: string;
  name: string;
  image: string | null;
};
