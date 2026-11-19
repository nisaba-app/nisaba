"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../ui/drawer";
import { cn } from "@/lib/utils";
import type { ConversationWithPartner } from "@/types";
import { Button } from "../ui/button";
import ChatPanel from "./ChatPanel";

type ConversationDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: ConversationWithPartner[];
  activeId: number | null;
  myId: string;
  onSelect: () => void;
  onBack: () => void;
};

function getOtherName(conversation: ConversationWithPartner, myId: string) {
  return conversation.userId === myId
    ? conversation.partnerName
    : conversation.userName;
}

function getInitials(name: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getPreview(conversation: ConversationWithPartner, myId: string) {
  if (!conversation.lastMessageText) return "without message";
  const prefix = conversation.lastMessageSenderId === myId ? "You" : "";
  return `${prefix}${conversation.lastMessageText}`;
}

export function ConversationDrawer({
  open,
  onOpenChange,
  conversations,
  activeId,
  myId,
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
      <DrawerContent className="p-0">
        {activeId === null ? (
          <>
            <DrawerHeader className="pr-12">
              <DrawerTitle>Messages</DrawerTitle>
            </DrawerHeader>

            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
                  No conversations yet.
                </p>
              ) : (
                <ul className="py-1">
                  {conversations.map((conversation) => {
                    const name = getOtherName(conversation, myId) ?? "User";
                    const isActive = conversation.id === activeId;

                    return (
                      <li key={conversation.id}>
                        <Button
                          className="w-full h-auto p-2"
                          variant="outline"
                          onClick={() => onSelect(conversation.id)}
                        >
                          <div className="mx-5 flex w-full justify-around">
                            <Avatar className="h-10 w-10 shrink-0">
                              <AvatarFallback>
                                {getInitials(name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">
                                {name}
                              </p>
                              {conversation.unreadCount > 0 && (
                                <Badge className="min-w-5 justify-center px-1.5">
                                  {conversation.unreadCount > 99
                                    ? "99"
                                    : conversation.unreadCount}
                                </Badge>
                              )}
                              <p className="truncate text-xs text-muted-foreground">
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
