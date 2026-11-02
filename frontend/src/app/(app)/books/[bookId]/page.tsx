import { fetchBook, fetchDiscussions } from "@/lib/fetch";
import DiscussionTable from "@/components/Discussions/discussion-table";
import CreateDiscussionForm from "./create-discussion-form";
import Pagination from "@/components/Pagination/Pagination";
import ErrorMessage from "@/components/Error/error-message";
import { BookDetail } from "@/components/Books/book-detail";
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
  const [{ data: book, error }, { data: session }] = await Promise.all([
    fetchBook(bookId),
    getServerSession(await headers()),
  ]);
  if (error) return <ErrorMessage message={error.message} />;
  if (!book) return <p>Book not found</p>;
  const {
    data: discussions,
    meta: metadisc,
    error: discerror,
  } = await fetchDiscussions(bookId, query);
  if (discerror) return <ErrorMessage message={discerror.message} />;

  const { data: favourites } = session?.user
    ? await fetchFavourites(session.user.id)
    : { data: undefined };
  const initialLiked = favourites?.some((f) => f.bookId === book.id) ?? false;
  return (
    <section>
      <BookDetail book={book} initialFavourited={initialLiked} />
      <div className="flex flex-col gap-4">
        <h2>Discusiones</h2>
        <div className="flex flex-col items-center">
          {metadisc && (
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
    </section>
  );
}
