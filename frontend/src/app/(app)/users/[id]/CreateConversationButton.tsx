"use client";
import AuthDialog from "@/components/Auth/auth-dialog";
import { useChatDrawer } from "@/components/Chat/ChatDrawer";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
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
  const { data: session, isPending: sessionPending } = authClient.useSession();

  async function onClick() {
    setPending(true);
    const { data, error } = await createConversation(partnerId);
    if (data) openConversation(data.id);
    if (error) console.log(error.message);
    setPending(false);
  }

  const triggerClassName = "h-11 w-full gap-2 sm:h-9 sm:w-auto";

  if (!sessionPending && !session?.user) {
    return (
      <AuthDialog
        trigger={
          <Button variant="outline" className={triggerClassName}>
            <MessageCircle />
            Message
          </Button>
        }
        onSubmitSuccessful={() => {}}
      />
    );
  }

  return (
    <Button
      variant="outline"
      disabled={pending || sessionPending}
      onClick={onClick}
      className={triggerClassName}
    >
      <MessageCircle />
      Message
    </Button>
  );
}
