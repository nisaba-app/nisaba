export function ImagePlaceholder({ text }: { text: string }) {
  return (
    <div className="flex size-full items-center justify-center rounded-full bg-muted p-4 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

export default async function AuthorImage({
  image,
  name,
}: {
  image: string | null;
  name?: string;
}) {
  if (!image) return <ImagePlaceholder text="Image is not available" />;

  return (
    <img
      src={image}
      alt={name ? `${name} portrait` : "Author portrait"}
      width={200}
      height={200}
      className="size-full rounded-full object-cover"
    />
  );
}
