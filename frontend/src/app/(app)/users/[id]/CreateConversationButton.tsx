"use client";
import { useChatDrawer } from "@/components/Chat/ChatDrawer";
import { Button } from "@/components/ui/button";
import { createConversation } from "@/lib/fetch/conversations";
import { useState } from "react";

export default function CreateCOnversationButton({
  partnerId,
}: {
  partnerId: string;
}) {
  const [pending, setPending] = useState(false);
  const { openConversation } = useChatDrawer();

  async function onClick() {
    setPending(true);
    const { data, error } = await createConversation(partnerId);
    if (data) openConversation(data.id);
    if (error) console.log(error.message);
    setPending(false);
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
