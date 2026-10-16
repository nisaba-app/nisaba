"use client";
import { Button } from "@/components/ui/button";
import { createConversation } from "@/lib/fetch/conversations";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateCOnversationButton({
  partnerId,
}: {
  partnerId: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    const { data, error } = await createConversation(partnerId);
    if (data) router.push(`/chat/${data.id}`);
    if (error) {
      console.log(error.message);
      setPending(false);
    }
  }

  return (
    <Button
      variant={"secondary"}
      disabled={pending}
      onClick={onClick}
      className="w-full"
    >
      create conversation
    </Button>
  );
}
