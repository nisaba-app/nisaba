import { Book } from "@ft/shared";
import Link from "next/link";
import { H1 } from "../Headings/headings";
import { getBookCoverUrl } from "@/lib/search/book-adapter";

export default function BookHeader({ book }: { book: Book }) {
  return (
    <Link href={"/books/" + book.id}>
      <div className="dark relative h-32 w-full overflow-hidden mb-4">
        <img
          src={getBookCoverUrl(book)}
          alt={book.title}
          className="absolute inset-0 h-full w-full object-cover object-center -z-10"
        />
        <div className="absolute inset-0 bg-linear-to-b from-background/70 via-background/80 to-background/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklch,var(--foreground)_6%,transparent),transparent_70%)]" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center">
          <H1 variant="serif" size="2xl" italic className="m-0 text-white">
            {book.title}
          </H1>
        </div>
      </div>
    </Link>
  );
}
