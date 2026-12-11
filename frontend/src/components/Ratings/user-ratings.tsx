"use client";

import { fetchRating } from "@/lib/fetch/ratings";
import { createRating, deleteRating, updateRating } from "@/lib/fetch/ratings";
import { RATING_SIZE } from "@ft/shared";
import { Star, Trash2 } from "lucide-react";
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
    <button
      type="button"
      className="inline-flex size-9 items-center justify-center text-marine touch-manipulation sm:size-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      {...props}
    >
      <Star
        aria-hidden="true"
        fill="currentColor"
        className={`size-8 sm:size-6 ${
          (fill && !parentHover) || hover
            ? "fill-marine text-marine"
            : "fill-muted stroke-primary"
        }`}
      />
    </button>
  );
}

function RatingIcons({
  rating,
  handleClick,
  isSignedIn,
}: {
  rating: number | null;
  handleClick: (arg: number) => void;
  isSignedIn: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="flex">
      {Array.from({ length: RATING_SIZE }).map((_, i) => {
        const value = i + 1;
        return (
          <RatingIcon
            key={i}
            aria-label={
              isSignedIn
                ? `Rate ${value} out of ${RATING_SIZE} stars`
                : `Sign in to rate ${value} out of ${RATING_SIZE} stars`
            }
            onClick={() => {
              setHover(null);
              handleClick(value);
            }}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(null)}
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
  const [pending, setPending] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const router = useRouter();
  const userId = session?.user?.id;

  useEffect(() => {
    let ignore = false;

    async function startFetching() {
      setRating(null);
      const { data } = await fetchRating(bookId);
      if (!ignore && data) {
        setRating(data);
      }
    }

    // Re-run once the async session resolves, otherwise a refresh loses the rating.
    if (userId) void startFetching();

    return () => {
      ignore = true;
    };
  }, [bookId, userId]);

  async function sendRating(value: number) {
    setPending(true);
    const { data, error } = rating
      ? await updateRating(bookId, rating.id, {
          rating: value,
        })
      : await createRating(bookId, {
          rating: value,
        });
    setPending(false);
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

  function handleRatingClick(value: number) {
    // Wait for the session lookup before deciding if the user is signed in.
    if (sessionPending || pending) return;
    if (!session) {
      setAuthOpen(true);
      return;
    }
    void sendRating(value);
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
      <div>
        <RatingIcons
          rating={rating?.rating ?? null}
          handleClick={handleRatingClick}
          isSignedIn={Boolean(session)}
        />
        {!session && (
          <AuthDialog
            open={authOpen}
            onOpenChange={(open) => setAuthOpen(open)}
            onSubmitSuccessful={() => {}}
          />
        )}
      </div>
      {session && rating?.rating && (
        <span className="flex gap-2 items-center">
          <span>{rating.rating}</span>
          <Button
            size="icon-sm"
            variant="destructive"
            type="button"
            onClick={handleDelete}
            aria-label="Remove rating"
          >
            <Trash2 aria-hidden="true" />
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
