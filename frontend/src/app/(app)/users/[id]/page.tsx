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
import { fetchFollowStatus } from "@/lib/fetch/followers";
import FollowSection from "./FollowSection";
import OnlineStatus from "@/components/Presence/OnlineStatus";
import { H1 } from "@/components/Headings/headings";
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
    <Card className="flex min-h-64 flex-col overflow-hidden rounded-sm gap-0 p-0">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <h2 className="font-medium">{title}</h2>
        <Badge variant="secondary" className="ml-auto tabular-nums">
          {count}
        </Badge>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {children ?? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            {empty}
          </p>
        )}
      </div>
    </Card>
  );
}

function ListRow({ href, title }: { href: string; title: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 border-b px-4 py-2.5 text-sm transition-colors last:border-b-0 hover:bg-muted/50"
    >
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export default async function UserProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ data: user, error }, { data: discussions }, { data: favourites }] =
    await Promise.all([
      fetchUserById(id),
      fetchDiscussionByUserId(id),
      fetchFavourites(id),
    ]);
  const h = await headers();
  const { data: session } = await getServerSession(h);
  const isSelf = session?.user.id === id;
  const { data: follow } = await fetchFollowStatus(id, h.get("cookie") ?? "");

  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;

  return (
    <div className="mx-auto flex w-full flex-col gap-6">
      <Card className="overflow-hidden rounded-sm border-border p-0">
        <div className="h-24 bg-linear-to-r from-primary/15 via-primary/5 to-transparent" />
        <div className="flex flex-col items-center gap-5 px-5 pb-6 sm:-mt-10 sm:flex-row sm:items-end sm:px-6">
          <Avatar className="size-32 shrink-0 ring-4 ring-background shadow-sm sm:size-40">
            <AvatarImage src={user.image ?? undefined} />
            <AvatarFallback className="font-eb-garamond text-4xl">
              {initialsFrom(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex min-w-0 flex-1 flex-col items-center gap-3 sm:items-start">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <H1
                variant="serif"
                size="4xl"
                className="m-0 wrap-break-words leading-tight"
              >
                {user.name}
              </H1>
              {!isSelf && (
                <Badge variant="secondary" className="h-6 [&_span]:text-xs">
                  <OnlineStatus userId={id} />
                </Badge>
              )}
            </div>
            <FollowSection
              key={`${id}-${session?.user.id ?? "anon"}`}
              userId={id}
              isSelf={isSelf}
              initialFollowing={follow?.isFollowing ?? false}
              initialFollowers={follow?.followersCount ?? 0}
              followingCount={follow?.followingCount ?? 0}
            />
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end">
            {isSelf ? (
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/account" />}
              >
                <Pencil />
                Edit profile
              </Button>
            ) : (
              <CreateConversationButton partnerId={id} />
            )}
          </div>
        </div>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        <ContentCard
          title="Discussions"
          icon={MessagesSquare}
          count={discussions?.length ?? 0}
          empty="No discussions yet."
        >
          {discussions?.length
            ? discussions.map((d) => (
                <ListRow
                  key={d.id}
                  href={`/discussions/${d.id}`}
                  title={d.title}
                />
              ))
            : null}
        </ContentCard>

        <ContentCard
          title="Favourites"
          icon={BookOpen}
          count={favourites?.length ?? 0}
          empty="No favourite books yet."
        >
          {favourites?.length
            ? favourites.map((f) => (
                <ListRow
                  key={f.id}
                  href={`/books/${f.bookId}`}
                  title={f.title}
                />
              ))
            : null}
        </ContentCard>
      </section>
    </div>
  );
}
