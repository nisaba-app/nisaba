import Image from "next/image";
import { CommandItem } from "@/components/ui/command";
import type { Book } from "@/lib/books";
import { getBookValue } from "@/lib/books";
import type { SearchArgs } from "@/lib/search/search-args";

export interface BookItemProps {
  book: Book;
  onSelect: (args: SearchArgs) => void;
  args: SearchArgs;
  /** List index; disambiguates cmdk value when the book carries no transport id. */
  index?: number;
}

export function BookItem({ book, onSelect, args, index = 0 }: BookItemProps) {
  return (
    <CommandItem
      value={getBookValue(book, index)}
      onSelect={() => onSelect({ ...args, query: book.title })}
    >
      {book.cover ? (
        <Image
          src={book.cover}
          alt={book.title}
          className="aspect-[1/1.6] h-10 w-auto rounded object-cover shrink-0"
          width={40}
          height={64}
        />
      ) : (
        <div
          role="img"
          aria-label={book.title}
          className="aspect-[1/1.6] h-10 w-auto rounded shrink-0 bg-muted"
        />
      )}
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium truncate">{book.title}</span>
        <span className="text-xs text-muted-foreground truncate">
          {book.author}
        </span>
      </div>
    </CommandItem>
  );
}
