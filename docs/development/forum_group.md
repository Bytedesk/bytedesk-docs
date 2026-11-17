---
sidebar_label: Forum Group
sidebar_position: 89
---

# Forum Group (Posts, Comments & Likes)

A forum-style group chat where every top-level message becomes a **post**. Members browse a post stream, open details, comment, reply (nested), and like — similar to a Feishu-style forum group.

## Overview

- **Forum group type**: choose **Forum** when creating a group; the chat area is replaced by a post stream view
- **Posts**: text and/or images (up to 9 per post); image-only posts are allowed
- **Comments & nested replies**: comment on a post, or reply to a comment (one nesting level visually, real parent links preserved)
- **Likes**: like/unlike any post (set semantics — repeated taps never flip the state unexpectedly)
- **Image viewer**: click any image to zoom in; multiple images in one post can be swiped
- **Refresh**: a refresh button next to the header actions reloads the latest posts with a loading indicator

## Create a forum group

1. Click **Create Group**
2. Select **Forum** as the group mode
3. Pick members and confirm

![forum_create](/img/development/forum_group/forum_create.png)

## Post stream

The main view lists posts as cards: author, time, text summary and image grid, with like and comment counts. Click a card to open its detail.

A composer at the top lets you publish a new post (Enter to send, Shift+Enter for newline). The image button uploads pictures first; thumbnails with a × badge can be removed before publishing.

![forum_posts](/img/development/forum_group/forum_posts.png)

## Post detail: comments, replies, likes

Click a post to open the detail drawer:

- full post text and image grid (click to zoom, swipe between images)
- paginated root comments
- **View replies** under a comment loads its nested replies
- reply to a comment — the reply target is shown above the input and can be cancelled
- like button with live count (list and detail stay in sync)
- delete your own posts/comments (group admins can delete any)

![forum_detail](/img/development/forum_group/forum_detail.png)

## Permissions

| Action | Who |
| --- | --- |
| Create posts / comments / likes | Group members (when the group is muted, only admins can post or comment; likes are unaffected) |
| Delete any post / comment | Group owner / admins |
| Delete own post / comment | Author |

## How it works (technical)

- Each post/comment is one message (`POST` / `POST_COMMENT` type) plus an index row in `bytedesk_group_forum_post` / `bytedesk_group_forum_comment`; likes live in `bytedesk_group_forum_like` (`(post, user)` unique).
- Message body and relation rows are committed in the same transaction (body persisted immediately, not via the deferred queue), so a freshly created comment renders with content right away.
- Comment rows keep author nickname/avatar snapshots for stable display.
- REST endpoints under `/api/v1/group/post/*` (create/query/detail, comment query/create/delete, like/set, delete) with `clientRequestUid` idempotency and batched like/comment counts (no per-post count queries).
- Likes use **set** semantics (`liked=true/false`), not toggle — safe under retries and double clicks.
