import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { getServerSession } from "@/lib/auth-client";
import { Card } from "@/components/ui/card";
import { Fragment } from "react/jsx-runtime";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { fetchUserById, fetchDiscussionByUserId } from "@/lib/fetch";
import { cookies, headers } from "next/headers";
import CreateCOnversationButton from "./CreateConversationButton";
import { fetchFavourites } from "@/lib/fetch/favourite";

export default async function UserProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookie = (await cookies()).toString() ?? "";
  const [{ data: user, error }, { data: discussions }, { data: favourites }] =
    await Promise.all([
      fetchUserById(id),
      fetchDiscussionByUserId(id),
      fetchFavourites(cookie),
    ]);
  const { data: session } = await getServerSession(await headers());
  if (error || !user) return <p>User not found</p>;
  return (
    <div className="max-w-5xl m-auto flex flex-col">
      <Card>
        <h1 className="flex justify-center w-full">{user.name}</h1>
        <div className="flex flex-row justify-evenly">
          <Avatar className="w-40 h-40">
            <AvatarImage src={user.image ?? undefined}></AvatarImage>
          </Avatar>
          <div className="w-full mx-40">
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
            {session?.user && <CreateCOnversationButton partnerId={id} />}
          </div>
        </div>
      </Card>
    </div>
  );
}
