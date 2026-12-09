"use client";
import { Loader2 } from "lucide-react";
import Avatar from "../Avatar/avatar";
import { getUserLabel } from "../Results/user-result-row";
import { Badge } from "../ui/badge";
import { User } from "@/types";

type Person = Pick<User, "id" | "name" | "fullName" | "image">;

export default function UserGroup({
  title,
  users,
  badge,
  pendingId,
  onSelect,
}: {
  title: string;
  users: Person[];
  badge?: string;
  pendingId: string | null;
  onSelect: (user: Person) => void;
}) {
  if (users.length === 0) return null;
  return (
    <section>
      <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
        {title}
      </p>
      <ul>
        {users.map((u) => (
          <li key={u.id}>
            <button
              type="button"
              disabled={pendingId !== null}
              onClick={() => onSelect(u)}
              className="flex w-full items-center gap-3 rounded-sm px-2 py-2 text-left hover:bg-accent disabled:opacity-50"
            >
              <Avatar user={u} size="lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {getUserLabel(u)}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {u.name}
                </span>
              </span>
              {badge && <Badge variant="secondary">{badge}</Badge>}
              {pendingId === u.id && (
                <Loader2 className="size-4 animate-spin" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
