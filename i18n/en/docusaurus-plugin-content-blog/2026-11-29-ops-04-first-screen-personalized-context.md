---
slug: ops-04-first-screen-personalized-context
title: "First-Screen Personalized Context: On-Demand Injection and First-Token Latency Control"
description: "Dynamically injecting VIP tier, pending-delivery orders, and the past week's complaints into the first-screen prompt easily bloats the prompt and pushes up first-token latency. This post shares an on-demand filtering and minimal-template mechanism: manage context in four layers, admit fields by intent domain and field ROI, replace natural-language prose with structured short tags, precompute and stream, and backstop with a token budget and attribution dashboard."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Context Engineering, Prompt Engineering, User Experience]
---

Dynamically injecting personalized context into the first-screen prompt—VIP tier, the status of pending-delivery orders, complaint records from the past week—easily bloats the prompt and pushes up first-token latency. If the user waits three seconds to see the first character, no amount of personalization in the opener matters.

The key to this problem is: **personalized context is not "the more the better"; it is about maximizing the information that is useful to the current conversation within a token budget**. First-token latency is driven mainly by input length (prefill), retrieval time, and serial first-screen calls, so you have to do both "subtraction" and "parallelization".

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at Weiyuai (Bytedesk) while deploying AI customer service systems for clients. In this post I want to share an on-demand filtering and minimal-template rendering mechanism for user context: **manage context in four layers, admit fields by intent domain and field ROI, replace natural-language prose with structured short tags, precompute and stream, and backstop with a token budget and an attribution dashboard.**

<!-- truncate -->

## Four Key Points of First-Screen Context Design

- **Context layering**: static, semi-static, dynamic, and real-time layers, treated differently by how often they change.
- **On-demand filtering**: admit fields by intent domain and field ROI; not every CRM field belongs in the first screen.
- **Minimal templates**: structured short tags; summarize long text first.
- **Precompute and parallelize**: caching, parallel retrieval, streaming output.

## The Overall Design

### Step 1: Layer the context

Split what gets injected into four layers:

- **Static**: persona, rules, wording standards—always present but compressed.
- **Semi-static**: user profile summary—cached per user.
- **Dynamic**: current order, logistics status—fetched by intent.
- **Real-time**: this turn's query and the last few turns—kept minimal.

The four layers change at completely different rates, so caching and injection strategies should be layered too rather than thrown into one pot.

### Step 2: On-demand filtering

First use lightweight intent classification to decide which domain the conversation belongs to (refund, logistics, complaint, inquiry) and inject only fields from that domain; then admit fields by "field ROI"—keep only the fields that have historically contributed to resolution, and demote the rest to "retrievable" (looked up when the model needs them).

Set TTLs and versions on fields to avoid injecting stale information. Equating "personalization" with "inject everything" lets latency and cost eat the experience.

### Step 3: Minimal templates

Do not assemble long prose in natural language; use structured short tags:

```
VIP:3|PendingDelivery:1|Complaints7d:0|Preference:Pickup
```

The model reads it fine, and it saves tokens. Long text (historical tickets, complaint records) is summarized offline into a one-line conclusion before injection.

### Step 4: Precompute and parallelize

Profiles, summaries, and order snapshots are computed near-line and placed in cache; the first screen only reads the cache; retrieval and first-screen rendering run in parallel; output streams, emitting safe wording first and personalization after to reduce perceived latency.

Do not assemble prompts from long natural-language prose, and do not let the first screen wait serially on multiple slow queries.

### Step 5: Budget management and attribution dashboard

Set a token cap per slot and truncate by priority when exceeded (order status > membership tier > complaint history); build a "field × latency × resolution" attribution dashboard and validate with ablation experiments whether each field deserves its tokens.

Track TTFT P50/P95, prompt token count, field hit rate, field contribution, and resolution rate.

## Key Takeaways

- Personalized context must **maximize information useful to the current conversation within a token budget**; more is not better.
- Layer context into **four tiers**: static always present but compressed, semi-static cached per user, dynamic fetched by intent, real-time kept minimal.
- Use **structured short tags** instead of natural-language prose; summarize long text offline first.
- Precompute, parallelize, and stream; backstop with a **token budget and attribution dashboard**, and validate field value with ablation experiments.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) the AI Agent supports custom system prompts and variable injection, with different context templates configurable per business scenario; the knowledge base and user profile can be retrieved on demand instead of being stuffed into the first screen in full; LLM calls stream output, emitting safe wording first and personalization after; conversation statistics provide the data foundation for first-token latency and resolution rate, supporting field-contribution attribution.
