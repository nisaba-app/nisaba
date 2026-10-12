import { fetchBooks } from "@/lib/fetch";

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<URLSearchParams>;
}) {
  const query = await searchParams;
  const { data, error } = await fetchBooks(query);
  if (error) return <p>{error.message}</p>;

  return (
    <div className="mt-20">
      <h2>Prueba</h2>
      {data.length == 0 && <p>No results</p>}
    </div>
  );
}
