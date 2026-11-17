---
slug: laya-intent-routing
title: "Exploring Laya in Bytedesk: Decide First, Then Respond"
authors: jackning
tags: [bytedesk, AI, Laya, Agent, Open Source, CustomerService]
---

When a customer says, "You charged me twice; fix this or I will cancel," the first useful action may not be a fluent reply. It may be recognizing a complaint, finding the billing team, and deciding whether a human should step in.

Bytedesk plans to evaluate the open-source decision model [Laya](https://github.com/NandhaKishorM/laya), served through [Ollama](https://ollama.com/library/laya), for customer-service intent recognition and routing. **This is a proposal, not an implemented or released integration. The benefits below are goals to validate, not proven product capabilities.**

**Bytedesk will not be locked to Laya.** The planned decision capability will allow model switching, including API integrations with providers such as Alibaba Cloud and Zhipu. Laya is the first evaluation option, not the only choice.

<!-- truncate -->

## What Is Laya? Think Triage, Not Conversation

Chat LLMs organize language, explain problems, and write replies. Laya targets bounded decisions: choosing among predefined categories, judging whether something is true, or rating text against a defined scale.

For example, it could help determine:

- Is a message a **consultation, complaint, suggestion, or something else**?
- Is it about **billing, technical support, or sales**?
- Does the customer explicitly request **cancellation or a human agent**?

Published by Convai Innovations, the default model has approximately 421 million parameters, is based on ModernBERT-large, and has Apache 2.0-licensed weights for self-hosting. It does not write customer replies, look up actual orders, or issue refunds.

**An important language boundary: the default `laya` model on Ollama is English-only.** The project also publishes a separate `laya-multilingual` model for 100+ languages, but it is not included in Ollama's default model. Simplified Chinese, Traditional Chinese, and mixed-language support need separate evaluation; the existence of a multilingual variant does not make this proposal Chinese-ready.

## Why Decide Before Responding?

If a request enters the wrong queue, a polished reply may still leave the customer bouncing between departments. Intent recognition helps establish which workflow should handle the request first.

Existing approaches include keyword rules and chat-model classification. Rules are transparent but can miss varied wording; chat models are flexible but introduce inference overhead and output-validation work. Laya offers another option: use a small decision model for bounded judgments and reserve complex explanations for an LLM or a human.

Not every task belongs here. Date comparisons, monetary calculations, and authorization checks should remain deterministic business logic. Multi-turn requests with several independent goals should not be forced into a single simple choice.

## What Bytedesk Hopes to Improve

### 1. Less Waiting and Fewer Transfers

For short messages and limited categories, a specialized model may reduce generative-classification overhead. The publisher reports millisecond-scale results on particular hardware. Bytedesk's actual latency also includes networking, queues, model loading, and subsequent processing: **a published inference benchmark is not an end-to-end service guarantee**.

### 2. A Workflow That Can Handle Uncertainty

Distribution information can help determine when to route automatically, ask for more information, or request human review. High confidence does not guarantee a correct answer, and its numeric value is not an accuracy rate. Automation boundaries must be evaluated against real customer-service samples.

### 3. Constrained Outputs, Not Infallible Decisions

Selecting a defined option is easier to integrate than interpreting a freely generated classification explanation. However, **not generating text does not prevent misclassification**. Missing a negation or labeling a complaint as a consultation can still harm the experience. Constrained output does not replace validation or human fallback.

### 4. A Deployment Option for Data Residency

Self-hosting can keep this decision step inside an enterprise network. Compliance still depends on access control, redacted logs, retention, and the downstream answering and fallback paths. Falling back to an external cloud model may still send customer messages outside the organization.

### 5. More Deliberate Compute Spending

Separating frequent, simple judgments from a larger model may improve resource utilization. Self-hosting is not a one-time investment with free operation: hardware, electricity, maintenance, scaling, and evaluation remain recurring costs. Compare total costs at equivalent quality and traffic levels.

## How a Customer-Service Workflow Might Cooperate

For a duplicate-charge complaint, the proposed workflow would identify billing and complaint signals, let existing rules choose the handling queue, and have an authorized tool or agent verify the bill before an agent or LLM writes the response.

Laya provides a **classification or handling recommendation**, not permission to refund. Urgency, churn signals, and handoff recommendations are potential later explorations, not released features. A refund request alone is not proof that a customer will leave.

Chinese traffic would remain on the existing path until separate language and quality gates pass. Even a positive handoff recommendation must still go through Bytedesk's workgroup, queue, and agent-availability rules.

## Laya vs. Jev: Choosing a Fit, Not Declaring a Winner

[Jev](https://docs.typesafe.ai/introduction), TypeSafe's decision model, also targets structured choices, judgments, and scores. Laya uses a similar System One API style. This does not make their language coverage, quality, thresholds, or entire feature sets interchangeable.

| Consideration | Laya | Jev |
| --- | --- | --- |
| Public integration path | Open weights; self-host the default English model through Ollama | Official documentation provides a hosted API and SDKs |
| Team responsibilities | Deployment, capacity planning, upgrades, and evaluation | Less self-managed inference infrastructure; service terms still need review |
| Data governance | Internal processing is possible; inspect logs and fallback paths too | Review processing regions, retention, contracts, and enterprise deployment options |
| Cost | Hardware, operations, and evaluation total cost | Current official pricing and contracts; do not assume a fixed billing model |
| Quality | Test target languages and business samples | Compare on the same samples, quality requirements, and end-to-end metrics |

Teams that want control over model deployment can investigate Laya. Teams that want less inference infrastructure to maintain can evaluate Jev's hosted service. Benchmarks on different hardware do not establish which is faster, more accurate, or cheaper for Bytedesk.

## No Single-Model Lock-In: Keep the Choice with the Business

Teams differ in their language, quality, latency, budget, and data-deployment requirements. Bytedesk plans to separate the customer-service decision from the model making it. Teams could self-host Laya or, once the corresponding adapters are implemented, use suitable models or decision services through Alibaba Cloud or Zhipu APIs. Jev is another candidate for evaluation. Switching between adapted models should be a configuration change, not a rewrite of intent classification and routing.

"Model switching" does not mean universal compatibility. Each provider's API, language coverage, output format, and data terms must be verified separately. A general-purpose model used for structured classification is not automatically a specialized decision model like Laya. This article does not claim Alibaba Cloud or Zhipu already offers an identical API, probability distribution, or confidence capability.

Each switch must pass business-sample evaluation and a limited rollout. A cloud API requires explicit data-transfer approval; failure of a local model must not silently send customer messages to another provider.

## Next: Validate Before Release

The proposed sequence starts with a provider-neutral decision interface and a Laya English API proof of concept, with Alibaba Cloud and Zhipu API adapters and model switching included in the phased plan. Offline evaluation, tool-routing shadow traffic, limited rollout, and rollback follow. Chinese support could use a separate multilingual service or an approved API model rather than depending exclusively on Laya. Exact models, integration order, automatic conversation classification, admin configuration, and human-handoff changes still require plan confirmation.

- Developers can read the [Laya Intent Recognition and Routing guide](/docs/docs/development/laya-intent-routing).
- The pending implementation plan is in the repository at `docs/plans/2026-10-18-laya-intent-routing-plan.md`; it is not published on the documentation site.

**Business-code implementation will not begin before the plan is approved.**

## Resources

- [Laya GitHub: model family and checkpoints](https://github.com/NandhaKishorM/laya)
- [Ollama Laya: default model capabilities and limitations](https://ollama.com/library/laya)
- [Laya Hugging Face model](https://huggingface.co/convaiinnovations/laya)
- [Laya Hugging Face demo](https://huggingface.co/spaces/convaiinnovations/laya-demo)
- [TypeSafe: Jev and System One](https://docs.typesafe.ai/introduction)

This article follows the official materials above. Releases, terms, and pricing may change. External demos are for exploration; do not upload customer data without authorization.
