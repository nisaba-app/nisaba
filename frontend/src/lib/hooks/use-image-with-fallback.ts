import { useState } from "react";

/** Hides a failed image URL until it changes, so a new URL can be retried. */
export function useImageWithFallback(url?: string | null): {
  src: string | undefined;
  onError: () => void;
} {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  return {
    src: url && failedUrl !== url ? url : undefined,
    onError: () => {
      if (url) setFailedUrl(url);
    },
  };
}
