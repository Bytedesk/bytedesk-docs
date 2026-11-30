---
slug: ops-08-handoff-context-summary-card
title: "Handoff Summary Cards: Generating Context in Milliseconds at the Moment of Transfer"
description: "An agent who opens with \"How can I help you?\" instantly ignites a user who was already frustrated. This post shares a handoff summary card generated in milliseconds at the transfer moment: a conclusion-first information architecture, pre-generation plus assembly instead of on-the-spot inference, a skeleton card first with summary and wording following, one-click adoption and feedback on the agent side, and metrics focused on first-sentence hit rate and first-response time."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Conversation Handover, Human Handoff, Human-AI Collaboration]
---

When the system decides a transfer to a human agent is necessary, an agent who opens with "How can I help you?" instantly ignites a user who was already frustrated.

When the agent's first sentence is "How can I help you?", the already-frustrated user has to explain the problem all over again. This is **the single biggest break in the handoff experience**. The summary card's goal is to let the agent's first sentence pick up exactly where the conversation left off.

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at Weiyuai (Bytedesk) while deploying AI customer service systems for clients. In this post I want to share a handoff summary card generated in milliseconds at the moment of transfer: **a conclusion-first information architecture, pre-generation plus assembly instead of on-the-spot inference, a skeleton card first with summary and wording following, one-click adoption and feedback on the agent side, and metrics focused on first-sentence hit rate and first-response time.**

<!-- truncate -->

## Four Key Points of Handoff Summary Card Design

- **Information architecture**: conclusion first; the agent needs a judgment and a next action, not a transcript.
- **Pre-generate and assemble**: update the summary incrementally during the conversation and only assemble at the moment of handoff.
- **Skeleton card first**: push entities and emotion first, then fill in the summary and wording within 1–2 seconds.
- **Agent-side interaction**: pinned, highlighted, one-click opener insertion, feedback loop.

## The Overall Design

### Step 1: Card information architecture—conclusion first

- A one-sentence statement of the core dispute.
- The user's real request (refund / compensation / apology / timeline).
- Actions already attempted (what the bot asked, what the user answered, submitted evidence or tickets).
- Emotion rating and trigger reason (for example, "3 consecutive negative turns + sarcasm").
- Key entities (order number, amount, logistics status, membership tier).
- 1–2 suggested openers.
- Risk flags (high-risk complaint, regulatory or media exposure, repeat contact).

Do not just list information; the agent needs a judgment and a next action, not a chat log.

### Step 2: Pre-generate and assemble, do not infer on the spot

The key to milliseconds is "pre-generate + assemble", not running the LLM at the moment of handoff. Update the summary incrementally during the conversation and only do the final assembly at the transfer moment; entities and emotion come from structured fields, and the summary sentence comes from a small model or cache.

Do not call the LLM live at the moment of transfer—once latency climbs, the card loses its point.

### Step 3: Skeleton card first, summary and wording after

At the transfer trigger, push a skeleton card (entities + emotion) first and fill in the summary and suggested wording within 1–2 seconds; if the model times out, fall back to a rule template so a card always exists.

### Step 4: Agent-side interaction and feedback

Pin the card, highlight key information, support one-click opener insertion, and let agents flag "helpful / not helpful" to feed back into summary optimization. Never show internal risk labels to the user.

### Step 5: Metrics

Track first-sentence hit rate, first-response time, first-contact resolution, post-handoff CSAT, card-load P95, and agent adoption rate.

## Key Takeaways

- The agent's "How can I help you?" is **the biggest break in the handoff experience**; the card's goal is to let the first sentence pick up where the conversation left off.
- Build the information architecture **conclusion-first**: core dispute, real request, actions attempted, emotion rating, key entities, suggested openers.
- Milliseconds come from **pre-generation plus assembly**; skeleton card first, summary and wording after, rule-template fallback.
- Track **first-sentence hit rate, first-response time, agent adoption rate**, and keep optimizing through feedback.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) when the bot hands off it carries the full conversation context, and the agent workbench can show the message history and key entities in the conversation panel; the AI Agent can generate a conversation summary for the agent before transfer; agents can insert suggested wording with one click; conversation statistics provide the data foundation for first-response time and CSAT.
