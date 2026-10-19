import { fetchBook, fetchDiscussions } from "@/lib/fetch";
import DiscussionTable from "@/components/Discussions/discussion-table";
import CreateDiscussionForm from "./create-discussion-form";
import Pagination from "@/components/Pagination/Pagination";
import FavouriteButton from "./FavouriteButton";
import { fetchFavourites } from "@/lib/fetch/favourite";
import { getServerSession } from "@/lib/auth-client";
import { headers } from "next/headers";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  if (sp.page) query.set("page", sp.page);
  const { bookId } = await params;
  const [{ data: book, error }, mine] = await Promise.all([
    fetchBook(bookId),
    getServerSession(await headers())
      .then(async ({ data: session }) =>
        session?.user ? (await fetchFavourites(session.user.id)).data : null,
      )
      .catch(() => null),
  ]);
  //const query = await searchParams;
  const {
    data: discussions,
    meta: metadisc,
    error: discerror,
  } = await fetchDiscussions(bookId, query);

  if (error) return <p>{error.message}</p>;
  if (!data || !data.length) return <p>Book not found</p>;
  const [book] = data;
  return (
    <div className="mt-20">
      <>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center">
            <h1> {book.title} </h1>
          </div>
          <div className="flex gap-8">
            {book.mdCoverImageUrl && (
              <img
                src={book.mdCoverImageUrl}
                alt={book.title}
                width="200"
                height="200"
              />
            )}
            <div className="flex flex-col gap-20">
              <ul>
                {book.contributors.map((a, i) => (
                  <li key={i}>
                    {a.author}: {a.role}
                  </li>
                ))}
              </ul>
              <div>
                {"Genres"}:{" "}
                {book.genre.map((c, i) => (
                  <span key={i}>
                    {c}
                    {book.genre.length - 1 != i && ", "}
                  </span>
                ))}
              </div>
              <div>
                {"Domain"}: {book.domain}
              </div>
              <FavouriteButton
                bookId={book.id}
                count={book.favouritesCount}
                initialLiked={initialLiked}
              />
            </div>
          </div>
          <h2>Discusiones</h2>
          <div className="flex flex-col items-center">
            {discerror || !metadisc ? (
              <p>{discerror?.message}</p>
            ) : (
              <>
                <DiscussionTable discussions={discussions} meta={metadisc} />
                <Pagination
                  page={metadisc.page}
                  totalPages={metadisc.totalPages}
                />
              </>
            )}
          </div>
          <div className="flex flex-col items-center">
            <CreateDiscussionForm bookId={bookId} />
          </div>
        </div>
      </>
    </div>
  );
}
