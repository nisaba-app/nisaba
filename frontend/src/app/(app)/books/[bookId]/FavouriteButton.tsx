"use client";
import { Button } from "@/components/ui/button";
import { createFavourite, deleteFavourite } from "@/lib/fetch/favourite";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

export default function FavouriteButton({
  bookId,
  count,
  initialLiked,
}: {
  bookId: number;
  count: number;
  initialLiked?: boolean;
}) {
  const { data: session, isPending } = authClient.useSession();
  const [like, setLike] = useState(initialLiked);
  const [total, setTotal] = useState(count);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (pending) return;
    if (!session?.user) {
      toast.add({
        type: "warning",
        title: "Log in required",
        description: "You need to be logged in to save your favourite books",
      });
      return;
    }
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
("use client");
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
