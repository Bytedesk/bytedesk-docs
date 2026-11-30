---
slug: ops-02-high-risk-write-confirmation-gate
title: "Three Gates for High-Risk Write Operations: Parameter Validation and User Confirmation"
description: "Changing a shipping address or cancelling a shipped order is a frequent, high-risk operation. One parameter hallucination from the LLM means real financial loss. This post shares a three-gate design: Schema constraints plus entity anchoring to eliminate free-form generation, a structured confirmation card that shows the consequences, server-side hard validation as the backstop, plus gradual rollout, circuit breaking, audit, and rollback."
authors: jackning
tags: [bytedesk, AI Customer Service, Experience Sharing, Tool Calling, Function Calling, Transaction Safety]
---

Changing a shipping address or cancelling an already-shipped order: these frequent, high-risk operations require the LLM to call backend system APIs and perform writes. The moment the model hallucinates a parameter—one wrong digit in an order number, one wrong address copied—execution means real financial loss.

The essence of a high-risk write is that "the model's output directly produces an irreversible business consequence". The core principle is therefore to **separate "understanding" from "execution" and put three gates in between**.

This post is part of an experience-sharing series on "AI customer service product and engineering practice", drawn from hands-on practice at Weiyuai (Bytedesk) while deploying AI customer service systems for clients. In this post I want to share a parameter-validation and confirmation-gate design: **Schema constraints plus entity anchoring at the parameter-generation stage to eliminate free-form generation, a structured confirmation card at the user-confirmation stage that shows the consequences, server-side hard validation as the backstop, plus gradual rollout, circuit breaking, audit, and rollback.**

<!-- truncate -->

## Four Key Points of High-Risk Write Design

- **The boundary between generation and execution**: the model only understands and assembles parameters; it never writes SQL or URLs directly.
- **Entity anchoring**: order numbers and addresses must come from real-time system retrieval, not from copying the conversation history.
- **Explicit confirmation**: a structured confirmation card shows the consequences; nothing executes until the user confirms.
- **Server-side hard validation**: ownership, state, amount, idempotency—never trust model output.

## The Overall Design

### Gate 1: Parameter generation—Schema constraints plus entity anchoring

Wrap every write operation as a tool and define its inputs with JSON Schema: order number, address ID, and refund amount must be strongly typed, enumerated, or regex-constrained. The model can only choose from candidates the system provides; it cannot generate free-form strings.

Order numbers and addresses must come from real-time retrieval results (the user's order list, address book), not from copying the conversation history—that is the primary source of parameter hallucination. When multiple candidates exist, ask for clarification; never guess. Do not let the model assemble SQL or URL parameters directly—that hands validation responsibility to the least controllable link.

### Gate 2: Explicit confirmation—a structured confirmation card

Render the parameters the model filled into a human-readable confirmation card showing the last four digits of the order number, the product, the shipping address, the amount, and the consequences (for example, "Cancellation cannot be undone; the refund arrives in 3–5 business days"). Nothing executes until the user clicks "Confirm".

Render the card from structured fields, not from free-form model sentences, to avoid a second round of hallucination. Higher-risk operations (cancelling a shipped order) demand stronger confirmation, such as a second checkbox or a verification code.

### Gate 3: Server-side hard validation

Never trust model output. Before execution, validate order ownership, whether the order state permits the operation, whether the amount exceeds limits, whether the address is in the user's address book, and whether the idempotency key has been used; any failure blocks the operation with an explainable reason.

After execution, provide a receipt, an audit log, and a revocation window. Do not rely on front-end confirmation alone without server-side validation, and do not ignore idempotency—a user double-clicking "Confirm" can trigger a duplicate refund.

### Operations support: gradual rollout, circuit breaking, audit, and rollback

Run a new tool in shadow mode first (log only, do not execute) and review samples manually; trip a circuit breaker automatically when the error rate crosses a threshold; configure risk levels and confirmation strength per business line. Track parameter-extraction accuracy, confirmation-stage drop-off, mis-operation rate, revocation rate, and API error rate.

## Key Takeaways

- Core principle: **separate "understanding" from "execution"**; the model only understands and assembles parameters.
- Generate parameters with **Schema constraints plus entity anchoring**; orders and addresses must come from system retrieval.
- A **structured confirmation card** shows the consequences; higher-risk operations demand stronger confirmation.
- **Server-side hard validation** backstops ownership, state, amount, and idempotency; add gradual rollout, circuit breaking, audit, and rollback.

## Practice in Bytedesk

The open-source Bytedesk customer service system ([GitHub](https://github.com/bytedesk/bytedesk), website https://www.weiyuai.cn ) the AI Agent supports tool calling (function calling); write tools can be registered as standard tools with `requiresApproval=true`, so after the model assembles parameters the request enters approval instead of executing directly; the server validates order ownership and state against the verified user identity, and model parameters play no part in authorization; human agents can handle sensitive operations that need a second confirmation directly in the conversation; full operation records are retained to support after-the-fact audit and tracing.
