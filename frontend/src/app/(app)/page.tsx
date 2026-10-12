import { BooksRail } from "@/components/Books/BooksRail";
import HomeHero from "@/components/Home/HomeHero";
import { fetchBooks } from "@/lib/fetch";
import { mapApiBookToBook } from "@/lib/search/book-adapter";
import { SEARCH_CATEGORIES } from "@/lib/search/request-params";

const POPULAR_SORT = { by: "pgDownloadCount", dir: "desc" } as const;
const RAIL_QUERY = { ...POPULAR_SORT, pageSize: "20" };

const VIEW_MORE_HREF = `${SEARCH_CATEGORIES.Books.routePrefix}?${new URLSearchParams(POPULAR_SORT)}`;

export default async function Home() {
  const { data, error } = await fetchBooks(new URLSearchParams(RAIL_QUERY));

  return (
    <>
      <HomeHero />
      {!error && (
        <div className="relative -mt-20 md:px-16 lg:px-24 xl:px-32 z-10">
          <BooksRail
            books={data.map(mapApiBookToBook)}
            viewMoreHref={VIEW_MORE_HREF}
          />
        </div>
      )}
    </>
  );
}
