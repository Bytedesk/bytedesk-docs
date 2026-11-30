---
slug: crossborder-09-metrics
title: "AI Customer Service Metrics: Layering, Definitions, and Funnel Attribution"
description: "'Bot resolution rate 85%' means little until the definition is known—if 'no transfer' counts as resolved, a stalling bot scores well. This post shares a metrics system with defensible semantics: three layers (outcome, process, diagnostic), definitions corrected by repeat-contact data, a funnel attribution chain, and composite-view operations that stop metrics from harming each other."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Metrics, Operations Analytics, FCR]
---

"Bot resolution rate 85%"—a great number for a review meeting, until someone asks: how is it defined? If "user didn't transfer to a human" counts as resolved, then a bot that parrots "please wait" while the user silently closes the window also gets counted as "resolved". A metrics system with vague definitions not only fails to guide optimization—it points the team in the wrong direction.

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at a global fast-fashion cross-border e-commerce platform. In this post I want to share **how to build the data metrics system for AI customer service: layering the metrics, defining their semantics precisely, and establishing relational analysis between them**.

<!-- truncate -->

![Illustration: Layered metrics system with funnel attribution](/img/blog/interview-series/crossborder-09-metrics.jpg)

## Four Key Points in Metrics System Design

- **Layer the metrics**: outcome, process, and diagnostic layers beat a flat list.
- **Define before measuring**: every metric needs a clear, executable definition.
- **Connect the metrics**: causal chains between metrics turn numbers into diagnosis.
- **Drive operations from data**: metrics must translate into daily monitoring and optimization actions.

## The Overall Design

I would build three layers—"outcome, process, diagnostic"—and connect them with a funnel.

### Step 1: Three-layer framework

- **Outcome metrics (North Star layer)**: bot resolution rate, first-contact resolution (FCR), user satisfaction (CSAT), cost per conversation. They answer "how well is support doing".
- **Process metrics (capability layer)**: intent recognition accuracy, knowledge hit rate, tool call success rate, transfer rate, average response time. They answer "which stage is failing".
- **Diagnostic metrics (detail layer)**: breakdowns by intent/country/language, badcase counts, stale knowledge counts. They answer "what exactly to change".

### Step 2: Define semantics precisely

A vaguely defined metric is worse than no metric. Examples:

- **Bot resolution rate**: share of conversations with no human transfer and no repeat contact within a window. The key point—**no transfer does not mean solved**; it must be corrected with repeat-contact data.
- **First-contact resolution (FCR)**: the problem is solved within a single conversation and there is no repeat contact on the same issue within 7 days. This is the more truthful North Star.
- **Knowledge hit rate**: the bot's answer cited knowledge AND the user's subsequent behavior (no follow-up, no transfer) validated it—merely "citing something" does not count as a hit.

### Step 3: Funnel attribution chain

Build the funnel: **conversation volume → intent recognized → knowledge hit → tool call success → bot resolution → user satisfied**. Wherever loss suddenly spikes, that is where the problem is:

- Low intent accuracy → upstream loss; improve NLU.
- Low knowledge hit rate → knowledge gap; add knowledge.
- Low tool call success → integration issue; debug interfaces.
- High resolution but low satisfaction → answer quality or experience issue; sample conversations for human review.

### Step 4: Monitoring and operations

- **Multi-dimensional drill-down**: slice by country, language, business scenario, and issue type to locate anomalies in specific segments.
- **Cadence**: daily reports on core metrics, weekly anomaly analysis, automatic alerts on unusual movements.
- **Composite view**: decide with "resolution rate × satisfaction × cost" together, preventing optimizing one metric at the expense of another—for example, pushing transfer rate down alone forces the bot to bluff when incapable, and satisfaction inevitably drops.

## Practice in Bytedesk

The conversation statistics module of the open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) provides operational metrics such as reception volume and satisfaction; the quality inspection module supports manual conversation sampling; ticket statistics reflect cross-team workflow efficiency. Combined with bot reception and transfer data, teams can assemble the composite "resolution—satisfaction—cost" view, providing the data foundation for this three-layer system.

## Key Takeaways

- Three layers: **outcome layer judges quality, process layer finds the stage, diagnostic layer sets actions**.
- Semantics before numbers: correct bot resolution rate with **repeat contacts**; FCR is the truer North Star.
- String metrics into a funnel—**fix wherever loss spikes**.
- Drill down by country, language, scenario, and issue type to locate anomalies.
- Use a composite view to prevent metrics from harming each other; single-metric optimization usually costs another metric.
