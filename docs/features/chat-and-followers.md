# Chat and Followers

*Plain-language guide to what the **chat** and **followers** features actually do, based on the implementation rather than assumptions.*

Think of chat as a very simple WhatsApp and followers as Instagram or X: **chat** is for talking to one person in real time, and **followers** let you keep people close so you can message them easily. They are two separate features, but they meet in one place — the people you follow show up first when you start a new conversation.

## Chat

Chat is **one-to-one only**: no groups, public channels or rooms. Messages are saved in the database, so the full history is still there when you reopen a conversation.

### The conversation inbox

The chat opens on a list of conversations. Each row shows the other person's **photo and name**, an **online dot** (green = connected, grey = disconnected), a **summary of the last message** (prefixed with `You:` when you sent it) and a **badge with the number of unread messages** (capped at `99`). A second badge at the top shows the **total unread messages** across all conversations, and the most recent conversation comes first.

You can reach it from the **messages button in the top bar**, whose badge shows `99+` when there are many unread messages. Inside the chat, the "new message" button (`✉️`/`+`) lives in the header.

### Starting a new conversation

The "new message" dialog groups people into three sections:

| Group | Who is in it |
| --- | --- |
| Following | People you follow |
| Followers | People who follow you, but whom you don't follow yet |
| More users | Everyone else, found through the username search box |

Picking someone creates the conversation (or reopens the existing one). You can also use the **"Message"** button on that person's profile; if you are logged out, the login dialog appears. Two rules apply: you cannot message yourself, and talking to someone again always reuses the existing one-to-one conversation instead of creating a duplicate.

### Sending messages

| Action | How |
| --- | --- |
| Send | Type in the box and press **Enter** or **Ctrl+Enter** |
| Line break | **Shift+Enter** |
| Empty message | Ignored — whitespace-only messages are not sent |

Messages are **text only** (minimum one character, not counting spaces at the ends). There are no attachments, no editing or deleting after sending, and no emoji picker, reactions or quotes — type emojis as plain text.

### Real-time delivery

Chat uses a **WebSocket** at `/ws`, so messages appear instantly without refreshing. Only conversations you have open/subscribed to deliver messages: opening a chat subscribes you and leaving unsubscribes, and the server checks that you are a participant (`FORBIDDEN` otherwise). If the socket is unavailable, sending falls back to plain HTTP — same result, just slightly slower.

### Read receipts and notifications

The `✓` / `✓✓` marks work like WhatsApp: one check means **sent**, two checks mean **seen**. Each conversation stores how far each participant has read; opening the chat (or returning to the tab) marks everything as read, and that position never moves backwards.

If a message arrives while you are not looking at that chat, a **toast notification** shows the sender's name and a shortened preview of the message. If you are already in the chat, it is simply marked as read, without bothering you.

### Online status

On connect, the server sends a snapshot of all online users and then broadcasts `online: true` / `online: false` as people come and go. You stay online as long as at least one of your tabs is open. If the connection drops, the client reconnects automatically every 2 seconds. The green dot and the "Online/Offline" text on profiles are visible to others, but not on your own avatar.

### Chat quick reference

| Want to… | Do this |
| --- | --- |
| Open the chat | Messages button in the top bar |
| Message someone new | `+` → Following, Followers or username search |
| Send a message | Enter or Ctrl+Enter |
| Add a line break | Shift+Enter |
| Check if they read it | `✓` sent, `✓✓` seen |
| See unread messages | Badges in the list and in the top bar |
| See who is online | Dot on avatar / "online" in the header |
| Edit, delete, attach files or create groups | **Not supported** |

## Followers

Following works like Instagram: it is free, needs no permission and anyone can do it. The wording is easy to mix up, so:

- **Followers** = who follows you (your audience).
- **Following** = who you follow (the people you are interested in).

Both numbers appear side by side on every profile.

### The Follow / Following button

On another user's profile, the button reads **Follow** (you don't follow them yet) or **Following** (click to unfollow). It updates **instantly** with an optimistic update: if the request fails, the button reverts and an error appears, and the counters update the same way. You must be logged in (otherwise the login dialog appears) and you cannot follow yourself (the button is hidden on your own profile and the server rejects it). The button only appears on the profile page, not in search results or in chat.

The follower and following numbers are **clickable** and open the full list of users (name, photo and a link to their profile), with up to three little avatars next to each count. Duplicate follows are impossible: the database uses a unique key on the pair (follower, followed), so clicking Follow twice or unfollowing when you already don't follow does nothing, and the counts always come from the server.

### Follow status and the chat connection

Visiting a profile asks "am I following this person?" to decide which label the button shows. This check also works for logged-out visitors (they simply follow nobody), so profiles look right for guests.

This is where the two features meet: the **New conversation** dialog loads your Following and Followers lists first, labelled accordingly, with the username search below. In short, following someone is the fastest way to keep them at hand for a future message.

### What followers do not do

- No notification when someone follows you.
- No private accounts and no approval of who follows you.
- No user blocking and no feed of updates from people you follow.
- No special badge for mutual follows.

### Followers quick reference

| Want to… | Do this |
| --- | --- |
| Follow someone | **Follow** button on their profile |
| Unfollow someone | **Following** button → back to Follow |
| See who follows you | Click the **followers** count |
| See who you follow | Click the **following** count |
| Follow while logged out | Not possible — the login dialog appears |
| Follow yourself | Not possible |
| Message someone you follow | Chat → `+` → Following |
| Get an alert when someone follows you | **Does not exist** |

## Cheat sheet

```text
CHAT
  ✔ One-to-one (no groups)
  ✔ Real-time messages, no refreshing
  ✔ History saved in the database
  ✔ ✓ sent → ✓✓ seen
  ✔ Unread badges + floating notifications
  ✔ Online/offline status
  ✘ Photos, files, editing, deleting, groups

FOLLOWERS
  ✔ Follow / Following (one click, instant update)
  ✔ Followers = follow you | Following = you follow
  ✔ Clickable counters with little avatars
  ✔ No duplicates, no self-following
  ✔ Your people appear first when starting a chat
  ✘ Notifications, private accounts, blocking, feed
```

<details>
<summary>Implementation map</summary>

**Chat**

- Backend WebSocket: `backend/src/modules/chat/chat.ws.ts`
- HTTP routes: `backend/src/modules/chat/chat.routes.ts`
- Conversations: `backend/src/modules/chat/conversation.repository.ts`
- Messages: `backend/src/modules/chat/messages.repository.ts`
- Tables: `conversations` and `messages` in `packages/shared/src/database/schema/`
- Frontend: `frontend/src/components/Chat/` (`ChatPanel`, `ChatDrawer`, `ConversationDrawer`, `CreateConversationDialog`)
- Events: `chat:subscribe`, `chat:unsubscribe`, `chat:send`, `chat:mark-read` (client) and `chat:message`, `chat:read`, `presence:*` (server)

**Followers**

- Backend: `backend/src/modules/followers/` (routes, controllers, repository)
- Table: `followers` in `packages/shared/src/database/schema/followers.ts` (primary key with both IDs)
- Frontend: `frontend/src/app/(app)/users/[id]/FollowSection.tsx`, `FollowStats.tsx`, `FollowButton.tsx`, `FollowListDialog.tsx`
- API helpers: `frontend/src/lib/fetch/followers.ts`
- Endpoints: `POST/DELETE /api/followers/:userId`, `GET /api/users/:userId/followers`, `GET /api/users/:userId/following`, `GET /api/users/:userId/follow-status`

</details>
