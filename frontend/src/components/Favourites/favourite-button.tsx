"use client";

import { useState } from "react";
import { Heart, HeartMinus, HeartPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { createFavourite, deleteFavourite } from "@/lib/fetch/favourite";
import { cn } from "@/lib/utils";

interface FavouriteButtonProps {
  bookId: number;
  name: string;
  initialFavourited?: boolean;
  labeled?: boolean;
}

export function FavouriteButton({
  bookId,
  name,
  initialFavourited = false,
  labeled = false,
}: FavouriteButtonProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [favourited, setFavourited] = useState(initialFavourited);
  const [hovered, setHovered] = useState(false);
  const [pending, setPending] = useState(false);
  const disabled = pending || sessionPending;

  const Icon = favourited
    ? hovered
      ? HeartMinus
      : Heart
    : hovered
      ? HeartPlus
      : Heart;

  const filled = favourited && !hovered;
  const label = favourited ? "In favourites" : "Add to favourites";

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
    setFavourited(next);
    setPending(true);

    const { error } = next
      ? await createFavourite(bookId)
      : await deleteFavourite(bookId);

    setPending(false);

    if (error) {
      setFavourited(!next);
      toast.add({
        type: "error",
        title: "Could not update favourite",
        description: error.message,
      });
    }
  }

  if (labeled) {
    return (
      <Button
        type="button"
        size="xl"
        variant={favourited ? "secondary" : "outline"}
        className="w-full gap-2"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void toggle();
        }}
        disabled={disabled}
        aria-busy={pending}
        aria-pressed={favourited}
        aria-label={favourited ? `Unfavourite ${name}` : `Favourite ${name}`}
        title={favourited ? "Unfavourite" : "Favourite"}
      >
        <Icon
          className="size-4"
          strokeWidth={filled ? 0 : 2}
          fill={filled ? "currentColor" : "none"}
        />
        <span>{label}</span>
      </Button>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void toggle();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={disabled}
      aria-busy={pending}
      className={cn(
        "relative z-10 inline-flex size-9 items-center justify-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
        favourited
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-foreground hover:bg-muted/80",
      )}
      aria-label={favourited ? `Unfavourite ${name}` : `Favourite ${name}`}
      aria-pressed={favourited}
      title={favourited ? "Unfavourite" : "Favourite"}
      type="button"
    >
      <Icon
        className="size-5"
        strokeWidth={filled ? 0 : 2}
        fill={filled ? "currentColor" : "none"}
      />
    </button>
  );
}
