"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../ui/drawer";
import { cn } from "@/lib/utils";
import type { ConversationWithPartner } from "@/types";

type ConversationDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: ConversationWithPartner[];
  activeId: number | null;
  myId: string;
  onNavigate?: () => void;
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
  onNavigate,
}: ConversationDrawerProps) {
  return (
    <Drawer
      modal={false}
      open={open}
      onOpenChange={onOpenChange}
      swipeDirection="left"
    >
      <DrawerContent className="p-0">
        <DrawerHeader className="pr-12">
          <DrawerTitle>Messages</DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              Todavia no hay conversaciones.
            </p>
          ) : (
            <ul className="py-1">
              {conversations.map((conversation) => {
                const name = getOtherName(conversation, myId) ?? "User";
                const isActive = conversation.id === activeId;

                return (
                  <li key={conversation.id}>
                    <Link
                      href={`/chat/${conversation.id}`}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted",
                        isActive && "bg-muted",
                      )}
                    >
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarFallback>{getInitials(name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium">{name}</p>
                          {conversation.unreadCount > 0 && (
                            <Badge className="min-w-5 justify-center px-1.5">
                              {conversation.unreadCount > 99
                                ? "99"
                                : conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {getPreview(conversation, myId)}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
