import { fetchBook, fetchDiscussions } from "@/lib/fetch";
import { BookDiscussions } from "@/components/Books/book-discussions";
import ErrorMessage from "@/components/Error/error-message";
import { BookDetailWithStickyHeader } from "@/components/Books/book-sticky-header";
import { JumpToSectionButton } from "@/components/Navigation/jump-to-section-button";
import { fetchFavourites } from "@/lib/fetch/favourite";
import { getServerSession } from "@/lib/auth-client-server";
import { headers } from "next/headers";
import {
  buildDiscussionListQuery,
  parseDiscussionOrder,
} from "@/lib/discussions/order";
import { Metadata } from "next";
import { ResultSearchControls } from "@/components/search/ResultSearchControls";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bookId: string }>;
}): Promise<Metadata> {
  const { bookId } = await params;
  const { data: book } = await fetchBook(bookId);
  return {
    title: book?.title || "Book not found",
    description: book?.description || "No description",
    //openGraph: {
    //  images: [book?.smCoverImageUrl, book?.mdCoverImageUrl],
    //},
  };
}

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
  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;
  const {
    data: discussions,
    meta: metadisc,
    error: discerror,
  } = await fetchDiscussions(bookId, query);
  if (discerror)
    return (
      <ErrorMessage message={discerror.message} status={discerror.status} />
    );

  const { data: favourites } = session?.user
    ? await fetchFavourites(session.user.id)
    : { data: undefined };
  const discussionItems = discussions ?? [];
  const initialLiked = favourites?.some((f) => f.bookId === book.id) ?? false;
  return (
    <section className="flex flex-col gap-4 pb-4">
      <ResultSearchControls></ResultSearchControls>
      <BookDetailWithStickyHeader
        book={book}
        initialFavourited={initialLiked}
      />
      {metadisc && (
        <>
          <section
            id="book-discussions"
            aria-label="Discussions"
            tabIndex={-1}
            className="flex scroll-mt-36 flex-col rounded-md border bg-card focus:outline-none"
          >
            <BookDiscussions
              items={discussionItems}
              bookId={bookId}
              order={order}
              searchQuery={discussionQuery}
              page={metadisc.page}
              totalPages={metadisc.totalPages}
            />
          </section>
          <JumpToSectionButton
            targetId="book-discussions"
            label="Discussions"
            icon="discussions"
          />
        </>
      )}
    </section>
  );
}
