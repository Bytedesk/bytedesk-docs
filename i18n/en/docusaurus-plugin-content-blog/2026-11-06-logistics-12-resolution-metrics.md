---
slug: logistics-12-resolution-metrics
title: "Resolution Up, Satisfaction Down: Metric Definitions and Whether Growth Is Real"
description: "Resolution climbing while satisfaction falls and repeat contacts rise means the metric definitions deserve suspicion first. This post shares how to nail down definitions, build a north-star-plus-four-layers metric system, attribute via funnel and segmentation, spot the six patterns of inflated resolution, and judge growth with long-term metrics."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Metric Systems, Data Attribution, Logistics Support]
---

At the monthly business review, the logistics agent's resolution curve kept climbing and the product team was ready to drop the chart into the quarterly report—until the operations lead put up two more charts: satisfaction heading down, repeat-contact rate climbing alongside. Same system, three metrics telling three different stories. Was the rising resolution real value, or growth manufactured by measurement? Nobody dared sign off on that number.

This post is part of the "AI Customer Service Product and Engineering Practices" experience-sharing series, drawn from a practice review of an AI customer service product at a leading logistics company. In this post I want to share **how to build the metric system and run attribution analysis that judge whether growth is genuinely effective when an AI agent's issue resolution rate keeps improving while user satisfaction falls and repeat-contact rate rises.** This kind of metric divergence shows up in almost every customer service agent project.

<!-- truncate -->

![Unify metric definitions → Decompose the service funnel → Audit cases by segment → Validate real benefit with experiments](/img/blog/logistics-agent/12-resolution-metrics.jpg)

## Five Key Design Points in the Metric System

- **Metric definitions**: the statistical definitions of resolution, repeat contact, satisfaction, and transfer rate.
- **Metric architecture**: a north-star metric plus layered experience, efficiency, and quality metrics.
- **Attribution ability**: funnel decomposition, segmented analysis, conversation quality inspection, experiment validation.
- **Judgment**: distinguishing "metrics look good" from "genuinely effective".
- **Business perspective**: long-term metrics and cost-benefit.

## The Overall Design

In this effort, I would suspect the metric definitions first and the product second. The overall approach in one sentence: **nail down the definitions first, then build the four-layer metric system, attribute via funnel plus segmentation, and verify with long-term metrics plus experiments.**

### Step 1: Nail down definitions before discussing ups and downs

When resolution rises while satisfaction falls and repeat contacts climb, the first reaction should not be rewriting responses but auditing definitions: **true resolution** must define an observation window—for example, the task completes within 7 days and the user does not return for the same issue; **repeat contact** needs a time window and a "same issue" matching rule; **satisfaction** must consider survey response rate and sample bias, not just the mean; **transfer rate** must distinguish user-requested transfers from system-forced ones. Without unified definitions, every analysis afterwards is wasted work.

### Step 2: Build the "north star + four layers" metric system

- **North star**: true issue resolution rate.
- **Experience layer**: satisfaction, first-contact resolution, resolution duration, complaint rate.
- **Efficiency layer**: automation completion rate, transfer rate, cost per service.
- **Quality layer**: erroneous execution rate, unauthorized-action rate, compliance.
- **Business layer**: long-term complaints, retention, repeat purchases, and cost-benefit.

Metrics across layers must be mutually consistent with unified definitions—reading any single layer alone invites one-sided conclusions.

### Step 3: Attribute with funnel plus segmentation

Walk the funnel of "recognize → understand → execute → feed back" layer by layer to find where loss concentrates, then split by scenario, user group, and channel for comparison; combine **conversation quality inspection with badcase clustering** to anchor metric anomalies in concrete conversation patterns; finally validate attribution hypotheses with A/B experiments, so coincidence is not mistaken for causation.

### Step 4: Watch for six patterns of inflated resolution

- The bot **ends sessions prematurely**, closing tickets before the problem is solved;
- **Irrelevant answers**, where recognition goes wrong from the start;
- **Explaining without acting**—the user asked for an address change and received a freight-rule lecture;
- **Incomplete resolution**, leaving the user to come back days later;
- **A deeply hidden transfer entry**, so users who want out cannot get out;
- **Poorly timed satisfaction surveys**, producing naturally optimistic samples.

All six push the resolution report up while pushing satisfaction down and repeat contacts up—exactly matching this anomaly.

### Step 5: Judge whether the growth is real with long-term metrics

Do not stop at current-period numbers: check whether long-term complaints and retention deteriorate, whether repeat purchases and cost-benefit improve in step, then run A/B comparisons as the final validation. If long-term metrics stay flat while only current resolution rises, it is most likely inflated measurement rather than real growth.

## Practice in Bytedesk

In the open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ), conversation records are fully retained so any session marked resolved can be replayed; the ticket module links source conversations and customers and records states such as resolved, verification passed, and verification failed, providing process evidence for "was the task actually completed"; conversation statistics slice satisfaction and volume by channel and scenario, and the quality inspection module supports manual sampling to label badcases. Definitions such as the "7-day observation window" and "returning for the same issue" need to be agreed on the business analytics side following this post—closing a ticket does not prove every customer goal was accomplished.

## Key Takeaways

- In anomaly investigations, **suspect the definitions first, the product second**: observation window, same-issue matching, survey response rate and sample bias, active versus forced transfers are the first things to nail down.
- The north star is true issue resolution, layered into experience, efficiency, quality, and business—metrics must be **mutually consistent with unified definitions**.
- Attribute with the funnel (recognize, understand, execute, feed back) plus segmentation (scenario, user group, channel), backed by conversation quality inspection and badcase clustering.
- Premature closure, irrelevant answers, explaining without acting, incomplete resolution, hidden transfer entries, poorly timed surveys—the six typical patterns of inflated resolution.
- To judge whether growth is real, watch long-term complaints, retention, repeat purchases, and cost-benefit, with A/B experiments as the final validation.
