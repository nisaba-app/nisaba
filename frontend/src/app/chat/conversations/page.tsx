import Link from "next/link";
import { fetchConversation } from "@/lib/fetch";
import { Card, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getServerSession } from "@/lib/auth-client";
import { cookies, headers } from "next/headers";

export default async function ConversationsList() {
  const cookie = (await cookies()).toString() ?? "";
  const { data: session } = await getServerSession(await headers());

  if (!session?.user) return <p>You need to be logged</p>;
  const { data: conversation, error } = await fetchConversation(cookie);
  if (error) return <p>{error.message}</p>;
  const myId = session.user.id;
  return (
    <ul className="mt-20">
      {conversation.map((c) => {
        const otherName = c.userId === myId ? c.partnerName : c.userName;
        const initials = (otherName ?? "?").slice(0, 2).toUpperCase();
        return (
          <li key={c.id}>
            <Link href={`/chat/${c.id}`}>
              <Card className="flex flex-row hover:bg-gray-200/20 justify-evenly">
                <Avatar className="w-10 h-10">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <CardTitle>{otherName}</CardTitle>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
