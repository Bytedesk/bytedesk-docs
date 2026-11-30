---
slug: ops-06-three-party-conversation-roles
title: "Reconstructing Roles in Three-Party Conversations: Message-Level Metadata and Information Isolation"
description: "In consumer, merchant-agent, and platform-agent arbitration calls, the bot keeps confusing who is speaking, to whom, and who is allowed to see what. This post shares a design that reconstructs conversation history at the data-structure level: message-level metadata, a unified role taxonomy, per-role segmented rendering, perspective switching with information isolation, separation of facts from statements, and rules as the tie-breaker."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Multi-turn Dialogue, Dialogue State Management, Permission Isolation]
---

An AI customer service system performs well on ordinary queries but keeps confusing the parties in three-party calls (consumer, merchant agent, and platform agent in an arbitration session).

The essence of a three-party call is **multiple parties, multiple perspectives, and asymmetric information**. What the model confuses is not the content but "who is speaking, to whom, and who is allowed to see". So reconstruct at the data-structure level instead of patching the prompt with "be careful to distinguish roles".

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at Weiyuai (Bytedesk) while deploying AI customer service systems for clients. In this post I want to share a redesign of conversation-history role tags and context input structure: **message-level metadata, a unified role taxonomy, per-role segmented rendering, perspective switching with information isolation, separation of facts from statements, and rules as the tie-breaker.**

<!-- truncate -->

## Four Key Points of Three-Party Call Design

- **Message-level metadata**: role, source, visibility scope, with roles drawn from a unified enum.
- **Role taxonomy**: display name, permissions, visible information scope.
- **Perspective switching and information isolation**: decide the addressee before every reply and include only what that party may see.
- **Separate facts from statements**: facts live in structured fields; rules break ties.

## The Overall Design

### Step 1: Message-level metadata

Every message carries speaker_role (consumer / merchant agent / platform agent / system), speaker_id, channel, timestamp, and visibility scope. Use a unified enum for roles; do not collapse them into "user / agent".

Do not simply concatenate the transcript, and do not cover every party with a single "agent" label.

### Step 2: A role taxonomy

Each role has a display name, permissions, and a visible-information scope; when rendering context, segment by role and label explicitly "The following is the consumer speaking" and "The following is the merchant agent speaking", and before each generation declare "You are now speaking to the consumer".

### Step 3: Perspective switching and information isolation

Before every reply, determine the addressee and include only the information that party may see in the prompt, so that merchant-internal wording or platform risk labels never leak to the consumer. Store facts (order, arbitration progress) separately from statements; facts live in structured fields and do not rely on the model recalling them from the transcript.

Never neglect privacy and commercial-information isolation—leaking merchant-internal wording to a consumer is a serious incident.

### Step 4: Handling conflicts

When the three parties disagree, platform rules and system facts win; the model does not adjudicate on its own. It only organizes information and suggests an arbitration path, and the final call goes to a human or a rules engine.

### Step 5: Evaluation

Track role-attribution accuracy, cross-talk rate (treating A's statement as B's request), information-leak rate, and arbitration resolution rate.

## Key Takeaways

- The essence of a three-party call is **multiple parties, multiple perspectives, asymmetric information**; reconstruct at the data-structure level.
- Every message carries **speaker_role, speaker_id, channel, timestamp, visibility scope**, with roles drawn from a unified enum.
- **Render per role in segments**, declare the addressee before each generation, and include only what that party may see.
- **Separate facts from statements**; conflicts are resolved by platform rules and system facts, and the model does not adjudicate.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) the conversation model distinguishes visitor, agent, bot, and system messages, and every message carries the sender role and timestamp; workgroups and routing assign agents by business line, and multi-party conversations can isolate visible information by role; the AI Agent can render a different context before replying depending on the current addressee; the ticket module handles arbitration issues that need cross-department routing, and the full message history is retained for after-the-fact tracing.
