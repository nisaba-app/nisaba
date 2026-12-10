"use client";
import { useEffect, useState, useMemo } from "react";
import { MessageSquarePlus, Search, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { toast } from "@/components/ui/toast";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { listFollowers, listFollowing } from "@/lib/fetch/followers";
import { fetchUsers } from "@/lib/fetch";
import { createConversation } from "@/lib/fetch";
import { authClient } from "@/lib/auth-client";
import { useChatDrawer } from "./ChatDrawer";
import { FollowUser, User } from "@/types";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import UserGroup from "./UserGroup";

export default function CreateConversationDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 300);
  const [following, setFollowing] = useState<FollowUser[]>([]);
  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [results, setResults] = useState<User[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [searchedFor, setSearchedFor] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const { data: session } = authClient.useSession();
  const myId = session?.user?.id;
  const { openConversation, reloadConversations } = useChatDrawer();

  const loading = open && !!myId && loadedFor !== myId;
  const searching = open && !!debounced && searchedFor !== debounced;
  const visibleResults = debounced ? results : [];

  const { followingList, followerList, others } = useMemo(() => {
    const followingIds = new Set(following.map((u) => u.id));
    const followerOnly = followers.filter((u) => !followingIds.has(u.id));
    const knownIds = new Set([
      ...followingIds,
      ...followerOnly.map((u) => u.id),
    ]);
    const others = visibleResults.filter((u) => !knownIds.has(u.id));
    const q = debounced.trim().toLowerCase();
    const matches = (u: { name: string | null; fullName: string | null }) =>
      !q || `${u.name ?? ""} ${u.fullName ?? ""}`.toLowerCase().includes(q);

    return {
      followingList: following.filter(matches),
      followerList: followerOnly.filter(matches),
      others,
    };
  }, [following, followers, visibleResults, debounced]);

  useEffect(() => {
    if (!open || !myId) return;
    let cancelled = false;

    Promise.all([listFollowing(myId), listFollowers(myId)]).then(
      ([followingRes, followerRes]) => {
        if (cancelled) return;
        if (followingRes.success) {
          setFollowing((followingRes.data ?? []).filter((u) => u.id !== myId));
        }
        if (followerRes.success) {
          setFollowers((followerRes.data ?? []).filter((u) => u.id !== myId));
        }
        setLoadedFor(myId);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [open, myId]);

  useEffect(() => {
    if (!open || !debounced) return;

    const controller = new AbortController();
    const params = new URLSearchParams({
      username: debounced,
      pageSize: "20",
    });

    fetchUsers(params, { signal: controller.signal }).then((res) => {
      if (controller.signal.aborted) return;
      setResults(
        res.success ? (res.data ?? []).filter((u) => u.id !== myId) : [],
      );
      setSearchedFor(debounced);
    });
    return () => {
      controller.abort();
    };
  }, [open, debounced, myId]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      setResults([]);
      setSearchedFor("");
      setLoadedFor(null);
    }
  }

  async function select(user: { id: string }) {
    if (pendingId) return;
    setPendingId(user.id);

    const { data, error } = await createConversation(user.id);

    if (error) {
      toast.add({
        type: "error",
        title: "Could not start conversation",
        description: error.message,
      });
    } else if (data) {
      await reloadConversations();
      openConversation(data.id);
      handleOpenChange(false);
    }

    setPendingId(null);
  }
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon-sm" arial-label="New conversation">
            <MessageSquarePlus />
          </Button>
        }
      />
      <DialogContent className="z-[60] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New conversation</DialogTitle>
          <DialogDescription>Choose someone to message</DialogDescription>
        </DialogHeader>
        <InputGroup className="h-9">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users..."
            aria-label="Search users"
          />
          {searching && (
            <InputGroupAddon align="inline-end">
              <Loader2 className="animate-spin" aria-hidden="true" />
            </InputGroupAddon>
          )}
        </InputGroup>
        <ScrollArea className="h-80">
          {loading ? (
            <p className="p-4 text-sm text-muted-foreground">Loading...</p>
          ) : (
            <div className="space-y-3 p-1">
              <UserGroup
                title="Following"
                users={followingList}
                badge="Following"
                pendingId={pendingId}
                onSelect={select}
              />
              <UserGroup
                title="Followers"
                users={followerList}
                badge="Follower"
                pendingId={pendingId}
                onSelect={select}
              />
              {debounced && (
                <UserGroup
                  title="More users"
                  users={others}
                  pendingId={pendingId}
                  onSelect={select}
                />
              )}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
