"use client";

import { useImageWithFallback } from "@/lib/hooks/use-image-with-fallback";

export function ImagePlaceholder({ text }: { text: string }) {
  return (
    <div className="flex size-full items-center justify-center rounded-full bg-muted p-4 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

export default function AuthorImage({
  image,
  name,
}: {
  image?: string | null;
  name?: string;
}) {
  const { src, onError } = useImageWithFallback(image);

  if (!src) {
    return <ImagePlaceholder text="Image is not available" />;
  }

  return (
    <img
      src={src}
      alt={name ? `${name} portrait` : "Author portrait"}
      width={200}
      height={200}
      className="size-full rounded-full object-cover"
      onError={onError}
    />
  );
}
