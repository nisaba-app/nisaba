"use client";

import { fetchRating } from "@/lib/fetch/ratings";
import { createRating, deleteRating, updateRating } from "@/lib/fetch/ratings";
import { RATING_SIZE } from "@ft/shared";
import { Star, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "../ui/toast";
import { Button } from "../ui/button";
import { Rating } from "@/types";
import { authClient } from "@/lib/auth-client";
import AuthDialog from "../Auth/auth-dialog";

function RatingIcon({
  fill,
  hover,
  parentHover,
  ...props
}: {
  fill: boolean;
  hover: boolean;
  parentHover: boolean;
} & React.ComponentProps<"button">) {
  return (
    <button type="button" className="size-6 text-amber-500" {...props}>
      <Star
        aria-hidden="true"
        fill={(fill && !parentHover) || hover ? "#ffd230" : "#fef3c6"}
      />
    </button>
  );
}

function RatingIcons({
  rating,
  handleClick,
}: {
  rating: number | null;
  handleClick: (arg: number) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="flex">
      {Array.from({ length: RATING_SIZE }).map((_, i) => {
        const value = i + 1;
        return (
          <RatingIcon
            key={i}
            aria-label={`Rate ${value} out of ${RATING_SIZE} stars`}
            onClick={() => handleClick(value)}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(value)}
            onBlur={() => setHover(null)}
            parentHover={Boolean(hover)}
            hover={hover ? hover > i : false}
            fill={rating ? rating > i : false}
          />
        );
      })}
    </div>
  );
}

export default function UserRatings({ bookId }: { bookId: number | string }) {
  const [rating, setRating] = useState<Rating | null>(null);
  const { data: session } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    async function startFetching() {
      setRating(null);
      const { data } = await fetchRating(bookId);
      if (!ignore && data) {
        setRating(data);
      }
    }

    let ignore = false;
    if (session) startFetching();
    return () => {
      ignore = true;
    };
  }, []);

  async function sendRating(value: number) {
    const { data, error } = rating
      ? await updateRating(bookId, rating.id, {
          rating: value,
        })
      : await createRating(bookId, {
          rating: value,
        });
    if (data) {
      setRating(data);
      router.refresh();
    } else {
      toast.add({
        type: "error",
        title: "Error",
        description: error.message,
      });
    }
  }

  async function handleDelete() {
    if (!rating) return;
    const { data, error } = await deleteRating(bookId, rating.id);
    if (data) {
      setRating(null);
      router.refresh();
    } else {
      toast.add({
        type: "error",
        title: "Error",
        description: error.message,
      });
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-1.5">
      <div className="relative">
        <RatingIcons rating={rating?.rating ?? null} handleClick={sendRating} />
        {!session && (
          <AuthDialog
            trigger={
              <button
                className="absolute inset-0 bg-transparent"
                aria-label="Sign in to rate book"
              />
            }
            onSubmitSuccessful={() => {}}
          />
        )}
      </div>
      {rating && (
        <span className="flex gap-2 items-center">
          <span>{rating.rating}</span>
          <Button
            size="icon-sm"
            variant="destructive"
            type="button"
            onClick={handleDelete}
            aria-label="Remove rating"
          >
            <X aria-hidden="true" />
          </Button>
        </span>
      )}
      {!rating && (
        <span className="text-center text-xs text-muted-foreground">
          Rate this book
        </span>
      )}
    </div>
  );
}
