"use client";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/fetch";
import type { Conversations } from "@ft/shared/schema";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, Fragment } from "react";
import Link from "next/link";
type User = {
  name: string;
  image: string;
};

type Dicussion = {
  id: number;
  title: string;
};

export default function UserProfile() {
  const params = useParams();
  const id = params.id;
  const rawId = String(id);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>("UNKNOWN");
  const [user, setUser] = useState<User[]>([]);
  const router = useRouter();
  const [discussions, setDiscussions] = useState<Dicussion[]>([]);
  const { data: session } = authClient.useSession();

  async function getUser(id: string) {
    setError("");
    setErrorCode("UNKNOWN");
    const res = await apiFetch<User>(`users/${id}`);
    if (!res?.success) {
      setError(res?.error?.message ?? "");
      setErrorCode(res?.error?.code ?? "UNKNOWN");
    } else {
      setUser(res.data);
      setError("");
      setErrorCode(null);
    }
  }

  async function getDiscussions(id: string) {
    const res = await apiFetch(`users/${id}/discussions`);
    if (!res.success) console.log(res.error.message);
    else setDiscussions(res.data);
  }

  async function createConversation(rawId: string) {
    const res = await apiFetch<Conversations>(`conversations`, {
      options: {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ partnerId: rawId }),
        headers: { "Content-Type": "application/json" },
      },
    });

    if (res.success) {
      const conversationId = res.data?.id;
      router.push(`/chat/${conversationId}`);
    }
  }

  useEffect(() => {
    if (!rawId || rawId === "undefined") return;
    getUser(rawId);
    getDiscussions(rawId);
  }, [rawId]);

  if (errorCode === "USER_NOT_FOUND") return <p>User not found</p>;

  return (
    <div className="max-w-5xl m-auto flex flex-col">
      <Card>
        <h1 className="flex justify-center w-full">{user.name}</h1>
        <div className="flex flex-row justify-evenly mx-50">
          <Avatar className="w-40 h-40">
            <AvatarImage src={user.image}></AvatarImage>
          </Avatar>
          <div className="mx-20 gap-4 flex flex-col">
            <ScrollArea className="w-full h-45 mx-auto rounded-md border">
              <div className="p-4">
                <h4 className="mb-4 text-lg leading-none font-medium">
                  Discussions
                </h4>
                {discussions.map((d) => (
                  <Fragment key={d.id}>
                    <div className="text-sm w-full justify-center flex hover:bg-gray-100">
                      <Link href={`/discussions/${d.id}`}>{d.title}</Link>
                    </div>
                    <Separator className="my-2" />
                  </Fragment>
                ))}
              </div>
            </ScrollArea>
            {session && (
              <Button
                variant="secondary"
                onClick={() => createConversation(rawId)}
              >
                create conversation
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
