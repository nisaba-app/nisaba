import { BooksRail } from "@/components/Books/book-rail";
import Footer from "@/components/Footer/footer";
import HomeHero from "@/components/Home/home-hero";
import { NavBar } from "@/components/NavBar/nav-bar";
import { fetchBooks } from "@/lib/fetch";
import { mapApiBookToBook } from "@/lib/search/book-adapter";
import { buildSearchHref } from "@/lib/search/url-params";

// TODO: replace force-dynamic with hash-based caching (regenerate when
// stale; longer cache when unchanged).
export const dynamic = "force-dynamic";

// The rail is a browse affordance, so it still asks the books endpoint
// directly. "View more" hands off to the search route instead.
const RAIL_QUERY = { by: "pgDownloadCount", dir: "desc", pageSize: "20" };

const VIEW_MORE_HREF = buildSearchHref({
  query: "",
  category: "Books",
  order: "Popular",
  domainValues: [],
  genreValues: [],
  topicValues: [],
  langCodeValues: [],
});

export default async function Home() {
  const { data, error } = await fetchBooks(new URLSearchParams(RAIL_QUERY));
  const books = !error && data ? data.map(mapApiBookToBook) : [];

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-sm focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
      >
        Skip to content
      </a>
      <NavBar animateEntrance />
      <main id="content" tabIndex={-1} className="focus:outline-none">
        <HomeHero />
        {books.length > 0 && (
          <div className="rail-enter relative -mt-20 md:px-16 lg:px-24 xl:px-32 z-10">
            <BooksRail
              books={books}
              description="Discover the books readers download most often."
              viewMoreHref={VIEW_MORE_HREF}
            />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
