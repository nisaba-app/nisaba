import { getAuthorImage } from "@/lib/author-image";

export function ImagePlaceholder({ text }: { text: string }) {
  return (
    <div className="flex h-[200px] w-[200px] items-center justify-center bg-gray-100 text-sm text-gray-500">
      {text}
    </div>
  );
}

export default async function AuthorImage({ image }: { image: string }) {
  /*const url = await getAuthorImage(image);
    if (!url)
        return <ImagePlaceholder text="Image is not available" />;*/

  return (
    <img
      src={image}
      alt={`${image}'s image`}
      width={200}
      height={200}
      className="object-cover"
    />
  );
}
