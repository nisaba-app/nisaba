import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getServerSession } from "@/lib/auth-client-server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import {
  BookOpen,
  ChevronRight,
  MessagesSquare,
  Pencil,
  type LucideIcon,
} from "lucide-react";
import { fetchUserById, fetchDiscussionByUserId } from "@/lib/fetch";
import { headers } from "next/headers";
import CreateConversationButton from "./CreateConversationButton";
import { fetchFavourites } from "@/lib/fetch/favourite";
import {
  fetchFollowStatus,
  listFollowers,
  listFollowing,
} from "@/lib/fetch/followers";
import FollowSection from "./FollowSection";
import OnlineStatus from "@/components/Presence/OnlineStatus";
import DiscussionRow from "@/components/Discussions/discussion-row";
import { BookSummaryRow } from "@/components/Books/book-summary-row";
import { toFavouriteSummary } from "@/components/Books/book-summary";
import ErrorMessage from "@/components/Error/error-message";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { data: user } = await fetchUserById(id);
  return {
    title: `${user?.name}'s profile` || "User not found",
    description: `${user?.name}'s profile page` || "No description",
  };
}

function initialsFrom(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

function ContentCard({
  title,
  icon: Icon,
  count,
  empty,
  children,
}: {
  title: string;
  icon: LucideIcon;
  count: number;
  empty: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-0 overflow-hidden rounded-sm border border-border bg-card p-0 shadow-none ring-0">
      <header className="flex items-center justify-between gap-2 border-b px-4 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <Icon
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="min-w-0 truncate font-eb-garamond text-2xl font-medium tracking-normal text-foreground">
            {title}
          </h2>
        </div>
        <Badge variant="secondary" size="md" className="shrink-0 tabular-nums">
          {count}
        </Badge>
      </header>
      {children ? (
        <div className="max-h-96 overflow-y-auto">{children}</div>
      ) : (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          {empty}
        </p>
      )}
    </Card>
  );
}

export default async function UserProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const h = await headers();
  const cookie = h.get("cookie") ?? "";
  const { data: session } = await getServerSession(h);
  const isSelf = session?.user.id === id;
  const [
    { data: user, error },
    { data: discussions },
    { data: favourites },
    { data: follow },
    { data: followerUsers },
    { data: followingUsers },
  ] = await Promise.all([
    fetchUserById(id),
    fetchDiscussionByUserId(id),
    fetchFavourites(id),
    fetchFollowStatus(id, cookie),
    listFollowers(id, cookie),
    listFollowing(id, cookie),
  ]);

  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;

  return (
    <section className="flex flex-col gap-4 pb-4">
      <Card className="flex flex-col gap-0 overflow-hidden rounded-sm border border-border bg-card p-0 shadow-none ring-0 sm:flex-row">
        <div className="flex w-full items-center justify-center p-4 sm:w-52 sm:shrink-0">
          <div
            className={`relative ${!isSelf && session?.user ? "mb-3" : ""}`}
          >
            <div className="size-40 overflow-hidden rounded-sm border border-border/60 bg-muted sm:size-44">
              <Avatar className="size-full rounded-sm after:rounded-sm">
                <AvatarImage
                  src={user.image ?? undefined}
                  className="rounded-sm"
                />
                <AvatarFallback className="rounded-sm font-eb-garamond text-4xl">
                  {initialsFrom(user.name)}
                </AvatarFallback>
              </Avatar>
            </div>
            {!isSelf && session?.user && (
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-4xl ring-2 ring-card">
                <OnlineStatus userId={id} />
              </div>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 py-5 pr-6 pl-4">
          <header className="flex flex-col items-center gap-1 text-center sm:items-start sm:text-left">
            <p className="font-sans text-xs text-foreground/80">
              Community member
            </p>
            <h1 className="min-w-0 font-eb-garamond text-5xl leading-14 font-medium tracking-normal wrap-break-words text-foreground">
              {user.name}
            </h1>
          </header>
          <FollowSection
            key={`${id}-${session?.user.id ?? "anon"}`}
            userId={id}
            isSelf={isSelf}
            initialFollowing={follow?.isFollowing ?? false}
            initialFollowers={follow?.followersCount ?? 0}
            followingCount={follow?.followingCount ?? 0}
            initialFollowerUsers={followerUsers ?? []}
            initialFollowingUsers={followingUsers ?? []}
            actions={
              isSelf ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/account" />}
                  className="h-11 w-full gap-2 sm:h-9 sm:w-auto"
                >
                  <Pencil />
                  Edit profile
                </Button>
              ) : (
                <CreateConversationButton partnerId={id} />
              )
            }
          />
        </div>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        <ContentCard
          title="Discussions"
          icon={MessagesSquare}
          count={discussions?.length ?? 0}
          empty="No discussions yet."
        >
          {discussions?.length ? (
            <div className="divide-y">
              {discussions.map((d) => (
                <DiscussionRow
                  key={d.id}
                  item={d}
                  showBookTitle
                  showAvatar={false}
                />
              ))}
            </div>
          ) : null}
        </ContentCard>

        <ContentCard
          title="Favourites"
          icon={BookOpen}
          count={favourites?.length ?? 0}
          empty="No favourite books yet."
        >
          {favourites?.length
            ? favourites.map((f) => (
                <BookSummaryRow
                  key={f.id}
                  summary={toFavouriteSummary(f)}
                  className="border-b px-4 py-4 transition-colors last:border-b-0 has-[[data-row-overlay]:hover]:bg-muted/50"
                  actions={
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  }
                >
                  <Link
                    href={`/books/${f.bookId}`}
                    aria-label={`View ${f.title}`}
                    data-row-overlay
                    className="absolute inset-0 z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  />
                </BookSummaryRow>
              ))
            : null}
        </ContentCard>
      </section>
    </section>
  );
}
