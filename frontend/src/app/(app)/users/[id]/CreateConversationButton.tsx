"use client";
import { useChatDrawer } from "@/components/Chat/ChatDrawer";
import { Button } from "@/components/ui/button";
import { createConversation } from "@/lib/fetch/conversations";
import { MessageCircle } from "lucide-react";
import { useState } from "react";

export default function CreateConversationButton({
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
      variant="outline"
      disabled={pending}
      onClick={onClick}
      className="h-11 w-full gap-2 sm:h-9 sm:w-auto"
    >
      <MessageCircle />
      Message
    </Button>
  );
}
