"use client";
import { Button } from "@/components/ui/button";
import { createFavourite, deleteFavourite } from "@/lib/fetch/favourite";
import { useState } from "react";

export default function FavouriteButton({
  bookId,
  count,
  initialLiked,
}: {
  bookId: number;
  count: number;
  initialLiked?: boolean;
}) {
  const [like, setLike] = useState(initialLiked);
  const [total, setTotal] = useState(count);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (pending) return;
    const next = !like;

    setLike(next);
    setTotal((t) => (next ? t + 1 : t - 1));
    setPending(true);

    const { error } = next
      ? await createFavourite(bookId)
      : await deleteFavourite(bookId);

    setPending(false);

    if (error) {
      setLike(!next);
      setTotal((t) => (next ? t - 1 : t + 1));
      console.log(error.message);
    }
  }

  return (
    <Button
      variant={like ? "default" : "secondary"}
      disabled={pending}
      onClick={toggle}
    >
      {like ? "Unlike" : "Like"}
      <span className="ml-1 tabular-nums">{total}</span>
    </Button>
  );
}
