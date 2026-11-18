import { fetchBook, fetchDiscussions } from "@/lib/fetch";
import { BookDiscussions } from "@/components/Books/book-discussions";
import ErrorMessage from "@/components/Error/error-message";
import { BookDetailWithStickyHeader } from "@/components/Books/book-sticky-header";
import { fetchFavourites } from "@/lib/fetch/favourite";
import { getServerSession } from "@/lib/auth-client";
import { headers } from "next/headers";
import {
  buildDiscussionListQuery,
  parseDiscussionOrder,
} from "@/lib/discussions/order";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const order = parseDiscussionOrder(sp.order);
  const discussionQuery = (sp.q ?? "").trim();
  const page =
    sp.page !== undefined && Number.isFinite(Number(sp.page))
      ? Number(sp.page)
      : undefined;
  const query = buildDiscussionListQuery({
    order,
    q: discussionQuery,
    page,
  });
  const { bookId } = await params;
  const [{ data: book, error }, { data: session }] = await Promise.all([
    fetchBook(bookId),
    getServerSession(await headers()),
  ]);
  await new Promise((resolve) => setTimeout(resolve, 50000));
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
  const discussionItems = discussions ?? [];
  const initialLiked = favourites?.some((f) => f.bookId === book.id) ?? false;
  return (
    <section className="flex flex-col gap-4 pb-4">
      <BookDetailWithStickyHeader
        book={book}
        initialFavourited={initialLiked}
      />
      {metadisc && (
        <div className="flex flex-col border rounded-md bg-card">
          <BookDiscussions
            items={discussionItems}
            bookId={bookId}
            order={order}
            searchQuery={discussionQuery}
            page={metadisc.page}
            totalPages={metadisc.totalPages}
          />
        </div>
      )}
    </section>
  );
}
