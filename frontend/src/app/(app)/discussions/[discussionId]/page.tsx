import { fetchBook, fetchDiscussionById } from "@/lib/fetch";
import ErrorMessage from "@/components/Error/error-message";
import { H1 } from "@/components/Headings/headings";
import { Comment, CommentWithReplies, DiscussionWithComments } from "@/types";
import CommentItem from "@/components/Comments/comment-item";
import { getServerSession } from "@/lib/auth-client";
import { headers } from "next/headers";
import CommentHeader from "@/components/Comments/comment-header";
import { MessageCircle } from "lucide-react";
import ReplyRootForm from "@/components/Comments/reply-root-form";
import { Book } from "@ft/shared";
import Link from "next/link";
import CommentBackToThread from "@/components/Comments/comment-back-thread";

/* export function buildTree(comments: Comment[]): CommentWithReplies[] {
  const ids = new Set(comments.map((c) => c.id));
  const childrenOf = new Map<number | null, Comment[]>();

  for (const c of comments) {
    const key = c.parentId && ids.has(c.parentId) ? c.parentId : null;
    childrenOf.set(key, [...(childrenOf.get(key) ?? []), c]);
  }

  function build(parentId: number | null): CommentWithReplies[] {
    return (childrenOf.get(parentId) ?? []).map((c) => {
      return { ...c, replies: build(c.id) };
    });
  }

  return build(null);
} */

export function buildTree(
  comments: Comment[],
  startId?: number,
): CommentWithReplies[] {
  const ids = new Set(comments.map((c) => c.id));
  const childrenOf = new Map<number | null, Comment[]>();

  for (const c of comments) {
    const key = c.parentId && ids.has(c.parentId) ? c.parentId : null;
    const siblings = childrenOf.get(key);
    if (siblings) siblings.push(c);
    else childrenOf.set(key, [c]);
  }

  function buildNode(c: Comment): CommentWithReplies {
    return {
      ...c,
      replies: (childrenOf.get(c.id) ?? []).map((child) => buildNode(child)),
    };
  }

  if (startId === undefined) {
    return (childrenOf.get(null) ?? []).map((c) => buildNode(c));
  }

  const start = comments.find((c) => c.id === startId);
  return start ? [buildNode(start)] : [];
}

/* function countComments(comments: CommentWithReplies[]): number {
  return comments.reduce(
    (total, comment) => total + 1 + countComments(comment.replies),
    0,
  );
} */

/* function logTree(comments: CommentWithReplies[]) {
  comments.forEach((comment) => {
    console.log(comment);
    if (comment.replies.length > 0) logTree(comment.replies);
  });
} */

/* function flattenFirstReplies(
  comments: CommentWithReplies[],
  parentId: number | null,
) {
  if (comments[0].replies.length == 0) return comments.slice(1);
  const arr: CommentWithReplies[] = comments[0].replies.map((r) => {
    return { ...r, parentId: parentId };
  });
  return arr.concat(comments.slice(1));
} */

function BookHeader({ book }: { book: Book }) {
  return (
    <Link href={"/books/" + book.id}>
      <div className="dark relative h-32 w-full overflow-hidden mb-4">
        <img
          src={book.mdCoverImageUrl || undefined}
          alt={book.title}
          className="absolute inset-0 h-full w-full object-cover object-center -z-10"
        />
        <div className="absolute inset-0 bg-linear-to-b from-background/70 via-background/80 to-background/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklch,var(--foreground)_6%,transparent),transparent_70%)]" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center">
          <H1 variant="serif" size="2xl" italic className="m-0 text-white">
            {book.title}
          </H1>
        </div>
      </div>
    </Link>
  );
}

function NoReplies() {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-4">
      <p className="font-bold">No replies yet</p>
      <p className="text-sm">
        Be the first to comment. Add your thoughts and get the conversation
        going.
      </p>
    </div>
  );
}

function OriginalComment({
  discussion,
}: {
  discussion: DiscussionWithComments;
}) {
  return (
    <div>
      <H1 className="mt-2 mb-4 text-3xl" bold variant="serif">
        {discussion.title}
      </H1>
      <p className="whitespace-break-spaces mb-4">
        {discussion.comments[0].content}
      </p>
      <span className="inline-flex gap-1 text-xs items-center bg-accent px-2 py-1 rounded-xl">
        <MessageCircle size="20" /> {discussion.comments.length - 1} replies
      </span>
    </div>
  );
}

export default async function DiscussionPage({
  params,
  searchParams,
}: {
  params: Promise<{ discussionId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { discussionId } = await params;
  const { at } = await searchParams;
  const startId = at ? Number(at) : undefined;

  const { data: discussion, error } = await fetchDiscussionById(discussionId);
  if (error) return <ErrorMessage message={error.message} />;

  const { data: book, error: bookError } = await fetchBook(discussion.bookId);
  if (bookError) return <ErrorMessage message={bookError.message} />;

  const { data: session } = await getServerSession(await headers());

  const replies = buildTree(discussion.comments, startId);

  // const tree = buildTree(discussion.comments, startId);
  //const replies = flattenFirstReplies(
  //  tree,
  //  startId ? tree[0].id : tree[0].parentId,
  //);
  //const replyCount = countComments(replies);

  return (
    <section>
      <BookHeader book={book[0]} />
      <CommentHeader
        comment={discussion.comments[0]}
        isOriginalPoster={false}
        isCommentAuthor={false}
      />
      <OriginalComment discussion={discussion} />
      <ReplyRootForm discussionId={discussionId} disabled={!session} />
      {at && <CommentBackToThread />}
      {replies.length == 0 ? (
        <NoReplies />
      ) : (
        replies.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            currentUserId={session?.user.id}
            originalPosterId={discussion.userId}
            disabled={!session}
          />
        ))
      )}
    </section>
  );
}
