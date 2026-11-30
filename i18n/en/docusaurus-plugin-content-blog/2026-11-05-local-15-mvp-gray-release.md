---
slug: local-15-mvp-gray-release
title: "Rolling Out to Multiple Business Lines in Three Months: MVP Scope, Onboarding Standards, and Gray-Release Gates"
description: "'Roll out to multiple business lines in three months' sounds like a charge order but executes like a minefield. This post shares how to survive it—standards before scale: an MVP scoped to one main line and one capability subset, a reusable onboarding checklist, layered gray release with explicit decision gates, and go/no-go metrics for expanding, rolling back, or iterating."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, MVP, Gradual Rollout]
---

"Roll out the customer service Agent to multiple business lines within three months"—such goals sound like a charge order but execute like a minefield: order rules differ, merchant habits differ, system interfaces differ. Charge ahead with full coverage and three business lines break simultaneously, leaving no time to roll back; stay too conservative with a single line and the three-month review finds no "rollout" to show.

This is the fifteenth and final article in an experience-sharing series on "AI customer service product and engineering practice," drawn from hands-on practice as an AI Product Manager focused on IM intelligent customer service at a local-life services platform. In this post I want to share **how to set the MVP scope, business onboarding standards, gray-release strategy, and cross-team collaboration mechanisms when rolling out the IM Agent to multiple business lines within three months despite divergent order rules, merchant habits, and system interfaces—and how to use effectiveness, cost, and risk metrics to decide whether to expand, roll back, or keep iterating**.

The answer in one sentence: **standards before scale**.

<!-- truncate -->

![Illustration: MVP pilot, rollout gates, and multi-line expansion](/img/blog/interview-series/local-15-mvp-gray-release.jpg)

## Three Key Points in a Three-Month Rollout

1. **Make sensible MVP scope trade-offs under time pressure**—knowing what not to do in month one matters more than knowing what to do.
2. **Take "standardized onboarding" seriously in platform rollouts**—onboarding cost dictates rollout speed.
3. **Design gray release and iteration with explicit decision gates**—expand, roll back, or iterate, each backed by objective data.

## Overall Approach

My principle is "**standards before scale**," phased across three months.

### Month One: MVP Scope — One Main Line + One Capability Subset

Not full coverage, but focus:

- Pick **1–2 high-frequency, relatively standardized, risk-controlled** scenarios (e.g., delivery order queries, hotel policy consultations) as the first batch;
- Capabilities limited to "**queries fully automatic + transactions require confirmation**"; high-risk operations explicitly excluded from the MVP;
- Produce **reusable onboarding specifications and tool interface standards**—the prerequisite for fast scaling in months two and three.

### The Ongoing Work: Business Onboarding Standards

Build an "onboarding checklist" to cut per-line integration cost:

- **Required items**: order context API, identity verification, business rule configuration, knowledge base content, escape hatch (human fallback);
- **Acceptance criteria**: integration tests passed, rule configuration reviewed, evaluation set met (each business provides 200+ eval cases), SLO commitment.

The goal: turn new business onboarding from "project-based development" into "**launch by standard configuration**," compressing the cycle to 2–3 weeks. Without standardization, month three inevitably stalls in some business line's integration debugging.

### Month Two: Gray Release — Layered Ramp-Up

- **By traffic**: 5% → 20% → 50% → 100%, with observation windows at each step;
- **By scenario**: queries first, transactions later; new users first, then everyone;
- **Explicit decision gates**: real resolution rate, erroneous execution rate, human-transfer wait time, financial-loss amount—meet the bar to expand; **anomalies trigger automatic circuit-break rollback** (error rate over threshold auto-switches to the old flow), never relying on manual vigilance.

### Cross-Team Collaboration

Clarify RACI: the **platform team** (algorithm/R&D) owns common capabilities and the tool gateway; **business teams** own rule accuracy and knowledge maintenance; **service operations** supply human feedback. Hold **biweekly joint reviews** with a unified dashboard syncing gray-release progress and metrics per business.

### Month Three: Decision Mechanism — Three Metric Groups for Go/No-Go

Each expansion is decided by three metric groups:

- **Effectiveness**: have real resolution and task completion reached that business's target line;
- **Cost**: are cost per service and onboarding cost within expectations;
- **Risk**: are erroneous execution, financial loss, and complaints within thresholds.

All three met → expand; **risk exceeded → roll back immediately and attribute**; effectiveness short but no risk → keep iterating, no blind expansion. Better slow than sick-at-scale.

## Practice in Weiyu

The modular design of Weiyu, the open-source AI customer service system ([GitHub](https://github.com/bytedesk/bytedesk), [website](https://www.weiyuai.cn)), serves exactly this incremental rollout: multi-channel access lets new business lines start from a single channel; skill groups and bots are independently configurable per line, enabling "launch by standard configuration"; AI Agent tool integrations follow unified interface specifications, cutting per-line integration cost; session statistics and QC provide monitoring data during gray release; human handoff is the mandatory "escape hatch" for every onboarding line. In self-hosted or private deployments, teams fully control the gray-release pace and data boundaries.

## Takeaways

- Core principle of a three-month rollout: **standards before scale**—month one's deliverable is the onboarding specification, not just features.
- The MVP only does "queries automatic + transactions confirmed"; high-risk operations are explicitly out.
- An onboarding checklist (order API, identity verification, rules, knowledge, human fallback) compresses onboarding to 2–3 weeks.
- Gray release ramps by traffic and scenario with decision gates at each step; **anomalies trigger automatic circuit-break rollback**.
- Expand/roll back/iterate is decided by effectiveness, cost, and risk—**roll back immediately on risk breach, iterate on effectiveness shortfall, never scale while sick**.
