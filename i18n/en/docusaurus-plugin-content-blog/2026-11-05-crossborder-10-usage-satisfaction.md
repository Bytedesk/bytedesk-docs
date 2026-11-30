---
slug: crossborder-10-usage-satisfaction
title: "Usage Up, Satisfaction Down: A Complete Data Attribution Walkthrough"
description: "Rising bot usage with falling satisfaction and first-contact resolution is the most unsettling anomaly pair in AI support operations, and optimizing before attributing often makes it worse. This post shares the attribution path: confirm the phenomenon first, drill down across user segments, issue types, funnels, and change timelines, match signature signals to the three root causes, then verify with sampled labeling and small-traffic A/B."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Data Attribution, Product Analytics, Badcase]
---

The bot self-service usage curve climbs steadily while satisfaction and first-contact resolution turn downward—the most unsettling anomaly combination in AI support operations. Rising usage may be good (more people willing to use the bot) or bad (the human entry got buried deeper and users are forced into the bot). Optimizing before attributing properly often makes things worse.

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at a global fast-fashion cross-border e-commerce platform. In this post I want to share **how to attribute the anomaly of bot self-service usage rising while user satisfaction and first-contact resolution fall: working through user segmentation, issue types, conversation funnels, model performance, and business outcomes to determine whether the problem lies in product design, knowledge quality, or model capability**.

<!-- truncate -->

![Illustration: Decomposing the divergence between rising usage and falling satisfaction](/img/blog/interview-series/crossborder-10-usage-satisfaction.jpg)

## Four Key Points in Data Attribution

- **Decompose anomalies structurally**: a fixed attribution path beats ad-hoc digging.
- **Drill down across dimensions**: multi-dimensional cross-analysis locates the problem segment.
- **Know the signature signals**: product design, knowledge quality, and model capability each fail differently.
- **End in action**: attribution only counts once it becomes an executable improvement plan.

## The Overall Design

I would attribute in four steps: confirm the phenomenon—drill down—discriminate root cause—verify and act.

### Step 1: Confirm the phenomenon is real

Rule out metric-definition artifacts before attributing, or everything after is wasted:

- Has the satisfaction-response sample changed? Are dissatisfied users simply more likely to rate?
- Is the usage increase driven by **new users flooding in** or by an **entry-point redesign**? The two mean completely different things.
- Control group check: is satisfaction stable among users who did not use the bot? If the whole market dropped, the problem may not be the bot at all.

### Step 2: Multi-dimensional drill-down

- **User segmentation**: new vs. returning, country/language, membership tier. If only new users' satisfaction drops, it is most likely onboarding and expectation management (product design).
- **Issue type**: which category's resolution fell hardest? Logistics dropping → possibly a data-interface failure; policy dropping → possibly stale knowledge.
- **Conversation funnel**: where do anomalous conversations stall? Watch intent accuracy, knowledge hit rate, and tool call success rate stage by stage.
- **Model performance**: were there recent model, prompt, or knowledge base changes? **Does the launch time align with the satisfaction inflection point?**—timeline alignment is the strongest evidence.

### Step 3: Signature signals of the three root causes

- **Product design problem**: usage rises but abandonment happens at the entry and first few turns; users give up quickly or demand a human immediately; low-satisfaction conversations are short.
- **Knowledge quality problem**: knowledge hit rate drops; answers miss the question mainly on policy topics; badcases dominated by "outdated/wrong answers"; usually caused by lagging knowledge updates.
- **Model capability problem**: intent accuracy drops; complex and long-tail questions perform worse; multi-turn dialogue interruption rate rises; usually caused by model changes or scenarios exceeding capability.

One signal I watch closely: if in transferred conversations the user's **first message is "human agent"**, the user has already lost trust in the bot—usually a holistic experience problem, not a single-point capability issue. Attribution must look at user behavior paths, not just metrics.

### Step 4: Verify and act

- **Sample and manually label** conversations matching the suspected root cause—read transcripts, listen to recordings, confirm the direction.
- Validate the fix with a small-scale A/B test before full rollout.
- Distill this anomaly pattern into a monitoring rule so **the same class of problem cannot recur unnoticed**.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) provides the data grips for this work: full conversation records enable reviewing anomalous conversations one by one; conversation statistics slice satisfaction and volume by channel and scenario; the quality inspection module supports manual sampling and badcase labeling; combining bot reception and transfer data quickly reveals the share of trust-loss sessions where "the first message demands a human".

## Key Takeaways

- Before attributing, **confirm the phenomenon is real**: definition changes and control groups are the first confounders to eliminate.
- Drill down on four axes: user segments, issue types, conversation funnel, and change timeline.
- Each root cause has signature signals: **entry abandonment points to product, stale answers point to knowledge, recognition decline points to model**.
- "First message demands a human" is a strong trust-loss signal, more intuitive than any metric.
- Validate attribution with sampled labeling, fix via small-traffic A/B, and consolidate into monitoring rules.
