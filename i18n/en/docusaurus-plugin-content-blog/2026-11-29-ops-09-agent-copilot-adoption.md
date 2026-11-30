---
slug: ops-09-agent-copilot-adoption
title: "Agent Copilot: An Industrial-Grade Overhaul to Lift Adoption Above 20%"
description: "The backend LLM generates three suggested replies in real time, yet agent adoption stays below 20% with complaints that the text is too long, too fake, and lacks warmth. This post shares an industrial-grade overhaul of agent-experience research and suggested-reply production: attribute first across timing, content, interaction, and trust; locate problems with interviews, shadowing, logs, and segmentation; overhaul wording, personalization, scenario fit, interaction, and factual grounding; and support it with pilots, decoupling from performance reviews, and a co-built phrase library."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Human-AI Collaboration, Workbench Design, User Experience]
---

In agent-assist (Copilot) mode, the backend LLM generates three suggested replies in real time based on the user's current question, for the human agent to adopt and send with one click. Yet production data shows agent adoption stuck below 20%, with agents complaining that the AI's text is too long, too fake, and lacking in human warmth.

When adoption is below 20%, **do not rush to change the model—attribute first**. There are four likely causes: wrong timing (the agent has already decided how to reply, and the popup is a distraction), wrong content (too long, too fake, factually wrong), wrong interaction (hard to edit—editing takes longer than retyping), and wrong trust (burned before, so the agent stops looking).

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at Weiyuai (Bytedesk) while deploying AI customer service systems for clients. In this post I want to share an industrial-grade overhaul of agent-experience research and suggested-reply production: **attribute first across timing, content, interaction, and trust; locate problems with interviews, shadowing, logs, and segmentation; overhaul wording, personalization, scenario fit, interaction, and factual grounding; and support it with pilots, decoupling adoption from performance reviews, and a co-built phrase library.**

<!-- truncate -->

## Four Key Points of Agent Copilot Design

- **Attribute first**: timing, content, interaction, trust—four causes, four fixes.
- **Research methods**: interviews plus shadowing plus logs plus segmentation.
- **Overhaul directions**: wording, personalization, scenario fit, interaction, factual grounding.
- **Organizational support**: pilots, decoupling from performance reviews, co-built phrase library.

## The Overall Design

### Step 1: Research—how agents actually use it

Methods: agent interviews, shadowing (watch how they actually edit), log analysis (adoptions, edits, deletions, edit distance), and segmentation (new vs experienced agents, business lines, scenarios).

A common insight: **agents want an "editable rough draft", not a "finished product"; they want it to "sound like me", not "sound like AI"**.
### Step 2: Overhaul the wording

Colloquial, short sentences, no template tone, conclusion first, length capped at a few dozen characters; use real transcripts from top agents as style examples or for fine-tuning.

### Step 3: Personalization and scenario fit

**Personalization**: learn from the agent's own historical replies and offer a "my tone" option.

**Scenario fit**: provide phrase skeletons per scenario—chasing logistics, apologizing, declining compensation—quality over quantity; two high-quality suggestions beat three filler ones.

### Step 4: Interaction and factual grounding

**Interaction**: one-click adoption plus inline editing plus sentence-level insertion instead of whole-paragraph replacement; add keyboard shortcuts; trigger when the agent opens the conversation, pauses typing, or a new user message arrives.

**Factual grounding**: connect to the order, logistics, and policy knowledge bases, and mark anything uncertain as "to be confirmed" so the agent never sends something wrong.

Do not only tweak the prompt without fixing the interaction, do not sacrifice accuracy to "sound human", and do not ignore agents' anxiety about being replaced.

### Step 5: Organization and metrics

Start with a pilot group and showcase exemplars; decouple adoption rate from agent performance reviews to avoid adoption for its own sake; build a feedback loop where adoptions, edits, and downvotes flow back weekly as bad cases, and let agents co-build the phrase library.

Track adoption rate, edit rate, edit distance, send time, agent NPS, human-rated reply quality, and CSAT. Do not evaluate on adoption rate alone, or agents will adopt blindly.

## Key Takeaways

- When adoption is low, **attribute first**: timing, content, interaction, trust—four causes, four fixes.
- Agents want an **editable rough draft** that "sounds like me", not "sounds like AI".
- Overhaul five areas: **wording, personalization, scenario fit, interaction, factual grounding**—the latter two are often the real reason adoption is low.
- Organizationally, **pilot, decouple from performance reviews, co-build the phrase library**; never evaluate on adoption rate alone.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) the agent workbench supports AI-assisted replies, and agents can adopt or inline-edit suggested wording with one click; suggestions are generated under business-scenario and knowledge-base constraints, and uncertain content is marked "to be confirmed"; adoption and edit records flow back for optimization; conversation statistics provide the data foundation for adoption and edit rates, and the quality-inspection module supports human-rated reply quality.
