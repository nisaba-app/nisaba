import SearchBar from "@/components/Books/search-bar";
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
    <>
      <h2>Prueba</h2>
      <SearchBar />
      {data.length == 0 && <p>No results</p>}
      {data.length > 0 && (
        <ul>
          {data.map((b) => (
            <li key={b.id}>
              {b.title}, {b.domainId}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
