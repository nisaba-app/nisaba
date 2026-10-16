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
    <section>
      <Button variant="secondary" onClick={() => createConversation(rawId)}>
        create conversation
      </Button>
    </section>
  );
}
