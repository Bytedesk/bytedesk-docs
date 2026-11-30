---
slug: ops-05-sarcasm-sentiment-reversal
title: "Sarcasm and Internet Slang: Avoiding Catastrophic Replies with Few-Shot Examples and a Sentiment-Reversal Module"
description: "\"Your shipping is so fast I won't receive it until my next life\"—literally a compliment, actually a complaint. This post shares a sarcasm and metaphor recognition design: build a sample library and lexicon that label literal versus true polarity, retrieve few-shot positive and negative examples dynamically, run an independent sentiment-reversal module that emits structured signals, and respond without calling it out—empathize first—while tracking the catastrophic-reply rate above all."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Emotion Recognition, Prompt Engineering, LLM Evaluation]
---

Users expressing a complaint habitually use internet slang, dialect homophones, and sarcasm: "Your shipping is so fast I won't receive it until my next life". Literally a compliment, actually a complaint.

The difficulty with sarcasm is that **literal sentiment and true sentiment are opposite**. If the model takes it literally, it replies "Thank you for the compliment" at the moment the user is angriest—that is catastrophic. So turn it into an independent recognition step instead of hoping the main model "gets it".

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at Weiyuai (Bytedesk) while deploying AI customer service systems for clients. In this post I want to share a sarcasm and metaphor recognition design: **build a sample library and lexicon that label literal versus true polarity, retrieve few-shot positive and negative examples dynamically, run an independent sentiment-reversal module that emits structured signals, respond without calling it out—empathize first, then offer a solution—and track the catastrophic-reply rate above all.**

<!-- truncate -->

## Four Key Points of Sarcasm Recognition Design

- **Samples and lexicon**: label literal and true polarity, continuously fed from bad cases.
- **Dynamic few-shot retrieval**: retrieve similar positive and negative examples for the current query instead of stacking a few fixed ones.
- **Independent sentiment-reversal module**: rules plus a small model score separately and emit structured signals.
- **Reply strategy**: do not call it out, empathize first, then offer a solution.

## The Overall Design

### Step 1: Build a sample library and lexicon

Collect internet slang, dialect homophones, and sarcastic patterns, and label "literal polarity / true polarity / intensity / whether it targets the platform", continuously fed from bad cases in real conversations. The lexicon handles high-frequency variants; the sample library handles the long tail.

A lexicon alone is not enough—homophones and variants are endless, so a sample loop is mandatory.

### Step 2: Few-shot examples must be retrieved dynamically

Stacking a few fixed examples cannot cover the space. Instead, retrieve similar positive and negative examples for the current query (literal praise vs actual sarcasm), state explicitly in the prompt "first decide whether it is sarcasm, then choose the reply strategy", and provide contrasting examples.

### Step 3: Add a sentiment-reversal module

Use rules plus a small model to score separately and emit "sarcasm probability, true sentiment polarity, intensity" as a structured signal injected into the main model; when the sarcasm probability is high, disable positive-tone templates and force the empathy path. The main model then does not have to judge from scratch, and the error rate drops noticeably.

### Step 4: Reply strategy

When sarcasm is detected, do not call it out ("You are right, we did keep you waiting"); acknowledge the emotion first, then offer a solution. A conservative apology beats mechanical praise. Do not lean on positive templates at low confidence, and give high-risk emotions a direct human entry point.

Do not expect one prompt to solve every pragmatic problem, and do not force a positive template at low confidence.

### Step 5: Evaluation

Build a sarcasm test set and track accuracy and recall, but focus on the "catastrophic reply rate"—the share of negative users who receive positive-tone wording. That metric reflects the real experience far better than overall accuracy. Pair it with manual spot checks and a weekly bad-case review.

## Key Takeaways

- The core contradiction of sarcasm is that **literal and true sentiment are opposite**; make it an independent recognition step.
- Use a **sample library plus a lexicon**: the lexicon handles high-frequency variants, the sample library handles the long tail.
- **Retrieve few-shot examples dynamically**, and have the **sentiment-reversal module** emit structured signals to the main model.
- Reply by **not calling it out, empathizing first, then offering a solution**; track the **catastrophic reply rate** above all.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) the AI Agent supports custom system prompts and few-shot example configuration, and contrasting sarcasm examples can be maintained per scenario; intent- and emotion-recognition results can be injected into the model as structured signals; sarcasm or high-risk emotions can be configured to hand off directly to a human; the quality-inspection module supports manual spot checks of replies and bad-case feedback to keep improving recognition accuracy.
