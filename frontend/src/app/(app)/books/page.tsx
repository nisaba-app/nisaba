import { fetchBooks } from "@/lib/fetch";
import { BookCard } from "@/components/Books/book-card";

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<URLSearchParams>;
}) {
  const query = await searchParams;
  const { data, error } = await fetchBooks(query);
  if (error) return <p>{error.message}</p>;

  const books = (data ?? []) as any[];

  return (
    <div className="mt-20 max-w-5xl mx-auto px-6">
      <header className="mb-8">
        <h1 className="font-['EB_Garamond:600'] text-[36px] leading-[1.15] text-black tracking-tight">
          Books
        </h1>
        <p className="text-[14px] text-[#737373] mt-1">
          Search results
        </p>
      </header>

      {books.length === 0 ? (
        <p className="text-[#737373]">No results</p>
      ) : (
        <div className="flex flex-col rounded-sm overflow-hidden gap-0.5">
          {books.map((book: any) => (
            <BookCard key={book.id ?? book.pgId} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
