import { fetchBook, fetchDiscussionById } from "@/lib/fetch";
import ErrorMessage from "@/components/Error/error-message";
import { Comment, CommentWithReplies } from "@/types";
import CommentItem from "@/components/Comments/comment-item";
import { getServerSession } from "@/lib/auth-client-server";
import { headers } from "next/headers";
import ReplyRootForm from "@/components/Comments/reply-root-form";
import CommentBackToThread from "@/components/Comments/comment-back-thread";
import BookHeader from "@/components/Discussions/book-header";
import OriginalComment from "@/components/Discussions/original-comment";
import NoReplies from "@/components/Discussions/no-replies";
import EditOriginalComment from "@/components/Discussions/edit-original-comment";
import DiscussionHeader from "@/components/Discussions/discussion-header";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { truncateText } from "@/lib/utils";
import { Suspense } from "react";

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ discussionId: string }>;
}): Promise<Metadata> {
  const { discussionId } = await params;
  const { data: discussion } = await fetchDiscussionById(discussionId);
  return {
    title: discussion?.title || "Discussion not found",
    description: discussion?.comments?.[0]?.content
      ? truncateText(discussion.comments[0].content)
      : "No description",
  };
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
  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;

  const { data: book, error: bookError } = await fetchBook(discussion.bookId);
  if (bookError)
    return (
      <ErrorMessage message={bookError.message} status={bookError.status} />
    );

  const { data: session } = await getServerSession(await headers());

  const replies = at
    ? buildTree(discussion.comments, startId)
    : buildTree(discussion.comments, startId).slice(1);

  if (at && replies.length == 0) return notFound();

  return (
    <section>
      <BookHeader book={book} />
      <DiscussionHeader
        discussion={discussion}
        comment={discussion.comments[0]}
      />
      {discussion.userId == session?.user.id ? (
        <EditOriginalComment discussion={discussion} />
      ) : (
        <OriginalComment discussion={discussion} />
      )}
      <ReplyRootForm discussionId={discussionId} />
      <Suspense>{at && <CommentBackToThread />}</Suspense>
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
