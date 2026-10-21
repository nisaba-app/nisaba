"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const message = error instanceof Error ? error.message : String(error);

  return (
    <div>
      <h2>Something went wrong!</h2>
      {message && <p className="text-destructive">{message}</p>}
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
