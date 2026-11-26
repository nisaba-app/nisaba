import { BooksRail } from "@/components/Books/book-rail";
import Footer from "@/components/Footer/footer";
import HomeHero from "@/components/Home/HomeHero";
import { NavBar } from "@/components/navBar/navBar";
import { ResultsSearchPanel } from "@/components/search/ResultSearchPanel";
import { fetchBooks } from "@/lib/fetch";
import { mapApiBookToBook } from "@/lib/search/book-adapter";
import { buildSearchHref } from "@/lib/search/url-params";

// Forces regenerate of page,
// TODO: implement a smarter cache with hash for page versions,
// regenerate on stale, increase cache time if unchanged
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
      <NavBar animateEntrance />
      <main>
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
