---
slug: ecommerce-12-resolution-definition
title: "The Resolution-Rate Trap: Designing an AI Customer Service Metrics System That Numbers Cannot Fool"
description: "User silence does not mean problem solved — the most expensive metric trap in AI customer service. This post shares a metrics system design — strict definitions for three resolution rates, four metric layers from north star to guardrails, metric combinations, and anti-gaming rules."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Metrics System, Resolution Rate]
---

A dark joke circulates in AI customer service: the bot answers, the user goes silent, and the dashboard shows a 90% resolution rate. The truth may be that the user gave up arguing and went off to call the complaint hotline. **"User silence" does not mean "problem solved"** — the most classic, and most expensive, metric trap in AI customer service.

This post is part of an experience-sharing series for AI customer service product managers and developers, drawn from hands-on practice as an intelligent service product manager at a large general e-commerce platform. In this post I want to share **how to build the intelligent service metrics system — defining the relationships among intelligent resolution rate, first-contact resolution, repeat-contact rate, human transfer rate, satisfaction, and service cost — to avoid both the definitional bias of counting a user's silence after the bot answers as solved and the experience damage of single-metric optimization.**

This is about metric rigor and insight into "metric hedging" and "definition gaming".

<!-- truncate -->

![Illustration: The resolution-rate definition trap and its metric relationships](/img/blog/interview-series/ecommerce-12-resolution-definition.jpg)

## Two Key Points in Metrics System Design

- **Metrics system design**: rigorous definitions with inter-metric relationships thought through.
- **Insight into metric hedging and definition gaming**: spotting the dark corners and defending against them proactively.

## The Overall Design

### Step 1: Name things precisely — strict definitions

- **Bot answer rate**: share of sessions the bot replied to — says nothing about resolution.
- **Bot self-service resolution rate**: share resolved without human involvement, confirmed by the user or by completed business processing.
- **True problem resolution rate**: share judged as resolved using **business outcomes** (was the refund completed, was the parcel delivered) + **user feedback** + **repeat contacts within 24/72 hours**.

**"User silence" must be split in two**: silence after successful processing (a positive signal) versus silence from an unsolved problem (a negative signal), distinguishable via follow-up outreach or repeat-contact data. A resolution rate that does not separate the two is a self-deceiving report.

### Step 2: Designing metric relationships

- **North Star metric**: true problem resolution rate (or satisfaction-weighted).
- **Process metrics**: intent accuracy, knowledge hit rate, task completion — **for diagnosis only, never as optimization targets**.
- **Efficiency metrics**: human transfer rate, cost per contact — **as constraints**.
- **Guardrail metrics**: repeat-contact rate, complaint rate, satisfaction — **red lines: any guardrail worsening fails the proposal, even if resolution improves**.

### Step 3: Avoiding single-metric optimization

- Every launch must be judged on a **"metric combination", not a single point**: lowering transfer rate must be checked against repeat-contact rate and satisfaction, preventing the "bot forcibly traps users" gaming.
- Build **metric-hedging monitoring**: divergences such as resolution rate rising while repeat-contact rate also rises **trigger automatic alerts** and attribution analysis. Divergence is often the smoke from a definitional fire.
- **Anti-gaming design**: resolution determination must not allow the bot to coax users into tapping "resolved" — **judgment weight rests primarily on business outcomes**.

### Step 4: The data-driven loop

Regular metric reviews → Bad Case attribution (model/knowledge/interaction/process) → optimization → A/B validation of the metric combination. A metrics system is not a one-time design but a living system continuously calibrated with the business.

### Two insights worth keeping

**"Guardrail metrics"**: efficiency metrics may only be optimized within guardrails as constraints — standard practice in mature metric design. Seek efficiency inside the guardrails; there is no business outside them.

**Resolution rate has natural gaming space**: designing anti-gaming mechanisms proactively is not paranoia but metric governance. Any measured metric will be optimized — including gamed — that is not human evil, it is a law of systems.

## How This Maps to Bytedesk

Bytedesk, the open-source AI customer service system ([GitHub](https://github.com/bytedesk/bytedesk), [site](https://www.weiyuai.cn)), provides the data foundation: session statistics dashboards cover reception volume, human transfer rate, satisfaction ratings and other core metrics; the quality inspection module supports sampling and Bad Case recycling; the VOC feedback module collects CSAT/NPS and complaints, feeding guardrail metrics; and AI versus human sessions are counted separately, making it easy to distinguish bot answers from true resolution. Business-outcome feedback needed for true resolution (e.g., refund completion status) can be incorporated via open APIs to business systems.

## Key Takeaways

- Strictly separate **answer rate, self-service resolution rate, and true resolution rate**; split silence into positive and negative signals.
- Four metric layers: **North Star, process (diagnose only), efficiency (constrain only), guardrails (red lines)**.
- Judge optimizations on **metric combinations**, with automatic alerts on divergence.
- **Resolution determination rests on business outcomes**; forbid coaxing "resolved" taps to inflate numbers.
- The metrics system is alive: review → attribute → optimize → A/B validate, calibrated continuously.
