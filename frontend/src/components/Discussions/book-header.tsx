import { Book } from "@ft/shared";
import Link from "next/link";
import { H1 } from "../Headings/headings";
import { getBookCoverUrl } from "@/lib/search/book-adapter";

export default function BookHeader({ book }: { book: Book }) {
  return (
    <Link
      href={"/books/" + book.id}
      className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <div className="relative isolate mb-4 h-32 w-full overflow-hidden bg-background text-foreground">
        <img
          src={getBookCoverUrl(book)}
          alt={book.title}
          className="absolute inset-0 h-full w-full object-cover object-center -z-10"
        />
        <div className="absolute inset-0 bg-linear-to-b from-background/30 via-background/45 to-background/65" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklch,var(--foreground)_6%,transparent),transparent_70%)]" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center">
          <H1 variant="serif" size="2xl" italic className="m-0 text-foreground">
            {book.title}
          </H1>
        </div>
      </div>
    </Link>
  );
}
