"use client";

import { useState } from "react";
import { Heart, HeartMinus, HeartPlus } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { createFavourite, deleteFavourite } from "@/lib/fetch/favourite";
import { cn } from "@/lib/utils";

interface FavouriteButtonProps {
  bookId: number;
  name: string;
  initialFavourited?: boolean;
  favourited?: boolean;
  onFavouritedChange?: (value: boolean) => void;
  labeled?: boolean;
  className?: string;
}

export function FavouriteButton({
  bookId,
  name,
  initialFavourited = false,
  favourited: controlledFavourited,
  onFavouritedChange,
  labeled = false,
  className,
}: FavouriteButtonProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isControlled = controlledFavourited !== undefined;

  const [internalFavourited, setInternalFavourited] =
    useState(initialFavourited);
  const [syncedInitial, setSyncedInitial] = useState(initialFavourited);
  const [hovered, setHovered] = useState(false);
  const [pending, setPending] = useState(false);

  if (!isControlled && initialFavourited !== syncedInitial) {
    setSyncedInitial(initialFavourited);
    setInternalFavourited(initialFavourited);
  }

  const favourited = isControlled ? controlledFavourited : internalFavourited;
  const disabled = pending || sessionPending;

  function commit(next: boolean) {
    if (isControlled) {
      onFavouritedChange?.(next);
    } else {
      setInternalFavourited(next);
    }
  }

  async function toggle() {
    if (disabled) return;

    if (!session?.user) {
      toast.add({
        type: "warning",
        title: "Log in required",
        description: "You need to be logged in to save your favourite books",
      });
      return;
    }

    const next = !favourited;
    commit(next);
    setPending(true);

    const { error } = next
      ? await createFavourite(bookId)
      : await deleteFavourite(bookId);

    setPending(false);

    // Roll back the optimistic update if the server rejected it.
    if (error) {
      commit(!next);
      toast.add({
        type: "error",
        title: "Could not update favourite",
        description: error.message,
      });
    }
  }

  const Icon = hovered ? (favourited ? HeartMinus : HeartPlus) : Heart;
  const filled = favourited && !hovered;
  const ariaLabel = favourited ? `Unfavourite ${name}` : `Favourite ${name}`;

  const labelledLayoutClass =
    "flex w-full items-center gap-2 h-11 px-4 text-base";
  const iconLayoutClass =
    "relative z-10 inline-flex size-9 items-center justify-center focus-visible:ring-offset-1";
  const stateClass = favourited
    ? labeled
      ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
      : "bg-primary-solid text-primary-solid-foreground hover:bg-primary-solid-hover"
    : labeled
      ? "border border-border bg-background text-foreground hover:bg-muted"
      : "bg-muted text-foreground hover:bg-muted/80";

  return (
    <Toggle
      type="button"
      pressed={favourited}
      onPressedChange={(next) => {
        if (next !== favourited) {
          void toggle();
        }
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseEnter={labeled ? undefined : () => setHovered(true)}
      onMouseLeave={labeled ? undefined : () => setHovered(false)}
      disabled={disabled}
      aria-busy={pending}
      aria-label={ariaLabel}
      title={favourited ? "Unfavourite" : "Favourite"}
      className={cn(
        "rounded-sm transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        labeled ? labelledLayoutClass : iconLayoutClass,
        stateClass,
        className,
      )}
    >
      <Icon
        className={labeled ? "size-4" : "size-5"}
        strokeWidth={filled ? 0 : 2}
        fill={filled ? "currentColor" : "none"}
      />
      {labeled ? (
        <span>{favourited ? "In favourites" : "Add to favourites"}</span>
      ) : null}
    </Toggle>
  );
}
