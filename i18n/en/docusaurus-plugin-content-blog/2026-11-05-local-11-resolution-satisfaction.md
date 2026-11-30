---
slug: local-11-resolution-satisfaction
title: "Resolution Rate Up, Satisfaction Down: Decomposing the Vanity Metric Gap"
description: "Bot resolution rising from 45% to 60% is a headline number—until satisfaction falls and repeat consultations climb alongside it. This post shares how to recompute 'real resolution,' decompose the metric tree, attribute diverging sessions by root cause, and fix the counting so the numbers stop lying."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Metrics, Service Quality]
---

After the smart customer service launch, bot resolution rose from 45% to 60%—a headline number for any report. But if satisfaction is falling and repeat consultation rising over the same period, the two facts together admit only one explanation: **the resolution gains are inflated**. The system may merely be "catching" sessions, not "solving" problems.

This is the eleventh article in an experience-sharing series on "AI customer service product and engineering practice," drawn from hands-on practice as an AI Product Manager focused on IM intelligent customer service at a local-life services platform. In this post I want to share **how to decompose service-quality metrics, distinguish real resolution from superficial automation, and locate the key causes of the divergence when bot resolution rises from 45% to 60% while satisfaction drops and repeat consultations climb**.

The heart of it is honesty with metrics—daring to admit your north-star metric may be polluted.

<!-- truncate -->

![Illustration: Decomposing the vanity metric behind diverging gauges](/img/blog/interview-series/local-11-resolution-satisfaction.jpg)

## Three Key Points in Metric Divergence Analysis

1. **Tell "vanity metrics" from "real value metrics"**—resolution rate is among the easiest to game.
2. **Master metric decomposition and bad-case attribution**, tracing an aggregate anomaly down to specific scenarios.
3. **Propose improvements that balance efficiency and experience**, rather than trading one for the other.

## Overall Approach

### Step 1: Recompute the Definition — Define "Real Resolution"

Resolution gains may come from loose counting: sessions closed by the bot count as resolved, user abandonment counts as resolved, any AI reply counts as resolved.

I would switch to **real resolution**: "the same problem is not re-consulted within N days, no human transfer, no negative rating." Recompute and see how much of the 60% survives. If real resolution is only 50%, ten points of "gain" were a counting game.

### Step 2: Metric-Tree Decomposition

Decompose resolution into: **intent recognition accuracy × task completion rate × user acceptance rate**.

Then examine repeat-consultation rate by problem type—wherever repeats spike is where the problem concentrates. Refund and compensation scenarios, with their strong demands, usually deteriorate most visibly.

### Step 3: Session-Level Attribution

Sample repeated-consultation and low-rated sessions, classify by root cause:

- **Answered the wrong question** (intent/retrieval issue): user asks A, system answers B;
- **Answer given but incomprehensible** (expression issue): jargon-dense, above the user's comprehension;
- **Generic reply without real resolution** (process issue): soothing scripts fobbing off refund demands;
- **Erroneous execution** (financial loss): most severe but usually a small share.

Assign percentages to decide remediation priority.

### Step 4: Recognize Common Divergence Causes

Experience points to three usual suspects:

1. To pump resolution, many sessions are "**caught**" with fallback scripts but never actually resolved;
2. The **human-transfer threshold was raised**—users who want a human can't get one, and the session counts as bot-resolved;
3. **Excessive clarification turns** exhaust user patience; mid-flow abandonment also counts as resolved.

The common thread: metrics improve while experience degrades.

### Step 5: Improvements

- **Anti-fudging mechanism**: detecting a repeat consultation on the same problem within a short window auto-escalates to a human;
- **Fix the resolution definition**: use real resolution; ban "closed = resolved";
- **Targeted remediation for high-repeat scenarios**: refund and compensation flows get dedicated processes and knowledge;
- **Bundle efficiency and experience metrics in evaluation**: resolution is assessed together with repeat rate and satisfaction—no single-metric optimization may degrade the others.

Better a 55% resolution that is real than an inflated 60%—otherwise the numbers look good while reputation bleeds, eventually rebounding on the business.

## Practice in Weiyu

Weiyu, the open-source AI customer service system ([GitHub](https://github.com/bytedesk/bytedesk), [website](https://www.weiyuai.cn)), provides the data foundation for this kind of metric scrutiny: the session statistics module decomposes handoff rates and outcomes by time, channel, and skill group; VOC satisfaction ratings link directly to sessions, so negative reviews trace back to specific conversations for root-cause review; session QC supports sampling review of bot reply quality. By stacking "repeat consultation detection" with "negative rating association," you can construct a real-resolution measurement that keeps vanity metrics from misleading iteration.

## Takeaways

- When resolution and satisfaction diverge, the first move is to **suspect the counting**: recompute "real resolution."
- Metric-tree decomposition (intent × completion × acceptance) plus repeat-rate distribution quickly pinpoints deteriorating scenarios.
- The usual divergence causes: **fallback-script session padding, raised human-transfer thresholds, over-clarification**.
- An anti-fudging mechanism (same-problem repeat auto-transfers to human) is the automatic safety net for experience.
- **Bundle efficiency and experience metrics**—better a slightly lower resolution that is real.
