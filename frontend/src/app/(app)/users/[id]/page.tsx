import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getServerSession } from "@/lib/auth-client";
import { Card } from "@/components/ui/card";
import { Fragment } from "react/jsx-runtime";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { fetchUserById, fetchDiscussionByUserId } from "@/lib/fetch";
import { headers } from "next/headers";
import CreateCOnversationButton from "./CreateConversationButton";
import { fetchFavourites } from "@/lib/fetch/favourite";
import { fetchFollowStatus } from "@/lib/fetch/followers";
import FollowButton from "./FollowButton";
import FollowSection from "./FollowSection";
import OnlineStatus from "@/components/Presence/OnlineStatus";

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
  console.log("PROFILE RENDER", {
    isSelf,
    sessionUser: session?.user.id,
    follow,
  });
  if (error || !user) return <p>User not found</p>;
  return (
    <div className="max-w-5xl m-auto flex flex-col">
      <Card>
        <div className="flex flex-col items-center">
          <h1>{user.name}</h1>
          {!isSelf && <OnlineStatus userId={id} />}
        </div>
        <div className="flex flex-col md:flex-row justify-evenly m-8">
          <div className="flex">
            <Avatar className="w-40 h-40">
              <AvatarImage src={user.image ?? undefined}></AvatarImage>
            </Avatar>
            <FollowSection
              key={`${id}-${session?.user.id ?? "anon"}`}
              userId={id}
              isSelf={isSelf}
              initialFollowing={follow?.isFollowing ?? false}
              initialFollowers={follow?.followersCount ?? 0}
              followingCount={follow?.followingCount ?? 0}
            />
          </div>
          <div className="w-full">
            <div className="w-full gap-4 flex flex-row">
              <ScrollArea className="w-full h-45 mx-auto rounded-md border">
                <div className="p-4">
                  <h4 className="mb-4 text-lg leading-none font-medium">
                    Discussions
                  </h4>
                  {discussions?.map((d) => (
                    <Fragment key={d.id}>
                      <div className="text-sm w-full justify-center flex hover:bg-gray-100">
                        <Link href={`/discussions/${d.id}`}>{d.title}</Link>
                      </div>
                      <Separator className="my-2" />
                    </Fragment>
                  ))}
                </div>
              </ScrollArea>
              <ScrollArea className="w-full h-45 mx-auto rounded-md border">
                <div className="p-4">
                  <h4 className="mb-4 text-lg leading-none font-medium">
                    Favourites
                  </h4>
                  {favourites?.map((f) => (
                    <Fragment key={f.id}>
                      <div className="text-sm w-full justify-center flex hover:bg-gray-100">
                        <Link href={`/books/${f.bookId}`}>{f.title}</Link>
                      </div>
                      <Separator className="my-2" />
                    </Fragment>
                  ))}
                </div>
              </ScrollArea>
            </div>
            {session?.user && !isSelf && (
              <CreateCOnversationButton partnerId={id} />
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
