"use client";
import { Badge } from "../ui/badge";
import { Drawer, DrawerContent, DrawerTitle } from "../ui/drawer";
import type { ConversationWithPartner } from "@/types";
import { Button } from "../ui/button";
import ChatPanel from "./ChatPanel";
import { ChatHeader } from "./ChatHeader";
import Avatar from "../Avatar/avatar";
import { cn } from "@/lib/utils";
import CreateConversationButton from "@/app/(app)/users/[id]/CreateConversationButton";
import CreateConversationDialog from "./CreateConversationDialog";

type ConversationDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: ConversationWithPartner[];
  activeId: number | null;
  myId: string;
  totalUnread: number;
  onSelect: (id: number) => void;
  onBack: () => void;
};

function getOtherUser(c: ConversationWithPartner, myId: string) {
  return c.userId === myId
    ? {
        id: c.partnerId ?? undefined,
        name: c.partnerName ?? undefined,
        image: c.partnerImage,
      }
    : {
        id: c.userId ?? undefined,
        name: c.userName ?? undefined,
        image: c.userImage,
      };
}

function getPreview(conversation: ConversationWithPartner, myId: string) {
  if (!conversation.lastMessageText) return "No messages yet";
  const prefix = conversation.lastMessageSenderId === myId ? "You: " : "";
  return `${prefix}${conversation.lastMessageText}`;
}

export function ConversationDrawer({
  open,
  onOpenChange,
  conversations,
  activeId,
  myId,
  totalUnread,
  onSelect,
  onBack,
}: ConversationDrawerProps) {
  return (
    <Drawer
      modal={false}
      open={open}
      onOpenChange={onOpenChange}
      swipeDirection="left"
    >
      <DrawerContent className="p-0 shadow-sm">
        {activeId === null ? (
          <>
            <ChatHeader contentClassName="gap-2 px-3">
              <DrawerTitle className="min-w-0 flex-1 truncate font-eb-garamond text-xl font-medium tracking-normal">
                Conversations
              </DrawerTitle>
              {totalUnread > 0 && (
                <Badge
                  className="min-w-5 shrink-0 justify-center px-1.5 tabular-nums"
                  aria-label={`${totalUnread} unread messages`}
                >
                  {totalUnread > 99 ? "99" : totalUnread}
                </Badge>
              )}
              <CreateConversationDialog />
            </ChatHeader>

            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
                  No conversations yet.
                </p>
              ) : (
                <ul className="divide-y divide-border/40">
                  {conversations.map((conversation) => {
                    const user = getOtherUser(conversation, myId);
                    const isActive = conversation.id === activeId;
                    const unread = conversation.unreadCount > 0;

                    return (
                      <li key={conversation.id}>
                        <Button
                          variant={isActive ? "secondary" : "ghost"}
                          aria-current={isActive ? "true" : undefined}
                          className="h-auto w-full justify-start gap-3 rounded-sm px-3 py-2.5 text-left"
                          onClick={() => onSelect(conversation.id)}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <Avatar
                              user={user}
                              size="lg"
                              online
                              className="shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p
                                  className={cn(
                                    "min-w-0 flex-1 truncate text-sm font-medium",
                                    unread && "font-semibold text-foreground",
                                  )}
                                >
                                  {user.name ?? "User"}
                                </p>
                                {unread && (
                                  <Badge
                                    className="ml-auto min-w-5 justify-center px-1.5 tabular-nums"
                                    aria-label={`${conversation.unreadCount} unread messages`}
                                  >
                                    {conversation.unreadCount > 99
                                      ? "99"
                                      : conversation.unreadCount}
                                  </Badge>
                                )}
                              </div>
                              <p
                                className={cn(
                                  "mt-0.5 truncate text-xs text-muted-foreground",
                                  unread && "text-foreground/80",
                                )}
                              >
                                {getPreview(conversation, myId)}
                              </p>
                            </div>
                          </div>
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        ) : (
          <ChatPanel key={activeId} conversationId={activeId} onBack={onBack} />
        )}
      </DrawerContent>
    </Drawer>
  );
}
