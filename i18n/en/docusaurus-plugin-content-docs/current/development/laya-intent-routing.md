---
sidebar_label: Laya Intent Routing
sidebar_position: 87
---

# Laya Intent Recognition & Routing

**Status: business integration proposal, pending approval; diagnostic endpoint implemented.** Bytedesk provides anonymous `GET /ollama/laya?message=...` and `POST /ollama/laya` for local protocol testing, but the shared decision adapter, decision configuration binding, and business routing remain proposals. The diagnostic endpoint has been tested against local Ollama 0.40.3 with `laya:latest`; this confirms connectivity and response shape, not classification quality or production readiness.

**Laya is an initial adapter, not a vendor lock-in.** The decision layer is planned to support configurable provider/model selection, including API adapters for Alibaba Cloud (`dashscope`) and Zhipu (`zhipuai`). Their existing provider registrations are not evidence that decision-specific adapters already exist.

## 1. Model Selection and Language Gate

[Laya](https://github.com/NandhaKishorM/laya) is a non-autoregressive decision-model family from Convai Innovations. It produces bounded, typed decisions instead of chat replies. Open weights do not imply error-free classification.

| Checkpoint | Architecture / size | Documented input budget | Language / availability |
| --- | --- | --- | --- |
| `laya` | ModernBERT-large / 421M | 512 tokens per question, including instructions, criteria, and state | English-only; default [Ollama model](https://ollama.com/library/laya) |
| `laya-multilingual` | mmBERT-base / 322M | Default 1024; project SDK documents explicit `max_len` up to 8192 | 100+ languages; separate checkpoint, not included in Ollama `laya` |
| `laya-typed-decisions` | ModernBERT-large / 421M | 1024 | Separate typed-decisions workflow; not included in Ollama `laya` |

Start with an **English-only protocol proof of concept (POC)**. Chinese, Traditional Chinese, mixed-language, and unknown-language traffic must stay on the existing path. Writing bilingual criteria does not turn an English checkpoint into a multilingual one. A separate multilingual service requires approval and its own contract, deployment, and quality evaluation; changing the Ollama `model` field alone is not sufficient.

That English gate applies to the default Laya adapter, not every future provider. Chinese support may instead use an approved Alibaba Cloud, Zhipu, or other API model after separate capability and quality validation. Each provider/model must declare its own supported tasks, languages, input limits, and evidence fields.

The default model can truncate oversized input. Bound the whole per-question input, not just message characters; use the checkpoint's tokenizer or a validated equivalent. Preserve relevant negations and recent context. Do not silently truncate a long conversation or drop candidates: abstain and follow the approved fallback policy.

## 2. Direct Ollama API

Prerequisites: a running Ollama **0.40.0 or later**, according to the model page, and a downloaded model:

```bash
ollama pull laya
```

Decision inference uses `POST /v1/systemone`, not `/api/chat` or `/api/generate`. Existing Spring AI `OllamaChatModel` and Ollama4j chat calls do not provide this decision API. The model page currently recommends HTTP or a TypeSafe SDK pointed at Ollama for inference; this does not prevent downloading with `ollama pull`.

| Request field | Shape / constraint |
| --- | --- |
| `model` | `laya` |
| `state` | String, JSON object, or array |
| `questions` | 1–64 named questions; associate answers by name, not object order |
| `keep_alive` | Optional residency duration, for example `10m`; not a timeout or a warmup guarantee |

| Question | `criteria` | Answer |
| --- | --- | --- |
| `choice` | Map of 2–26 options to descriptions; an individual description may be `null`, for example `{"billing": null, "other": null}` | `choice`, `probabilities`, `confidence` |
| `noul` | Optional map describing `"true"` and `"false"` | `noul`: probability of true; no `confidence` field |
| `score` | Array of 2–26 descriptions, lowest first, indexed from 0 | `score`, `legend`, `probabilities`, `confidence` |

Keep a choice to roughly 20 options, including an explicit `other` or `none` when appropriate. `choice.criteria` itself is not documented as nullable. `score` is a probability-weighted level and may be fractional; it is neither a probability nor an automatic business priority. `confidence` describes distribution concentration, **not correctness probability**. Even reported probabilities need evaluation and calibration on the target domain.

### Request Example

English input is intentional, even in translated versions of this guide. The request covers all three primitives; using them in a demo does not implement human handoff or urgency routing.

```bash
curl --fail-with-body --connect-timeout 3 --max-time 60 \
  http://localhost:11434/v1/systemone \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "laya",
    "keep_alive": "10m",
    "state": "We were charged twice. Please refund the duplicate. I need a human agent today.",
    "questions": {
      "intention": {
        "type": "choice",
        "instructions": "Classify the primary customer-service intent.",
        "criteria": {
          "consult": "Asking about products, pricing, or usage",
          "complaint": "Dissatisfaction, billing dispute, or refund claim",
          "suggestion": "Suggestion or feature request",
          "other": "None of the above"
        }
      },
      "need_agent": {
        "type": "noul",
        "instructions": "Does the customer explicitly request a human agent?"
      },
      "urgency": {
        "type": "score",
        "instructions": "Rate the urgency expressed in this message.",
        "criteria": ["No urgency stated", "Wants timely attention", "Explicit critical deadline or blocking issue"]
      }
    }
  }'
```

The 60-second limit is for a manual POC that may include model loading, **not** the online request budget.

### Illustrative Response, Not a Measured Result

```json
{
  "model": "laya",
  "answers": {
    "intention": {
      "type": "choice",
      "choice": "complaint",
      "probabilities": {"consult": 0.05, "complaint": 0.91, "suggestion": 0.01, "other": 0.03},
      "confidence": 0.88
    },
    "need_agent": {"type": "noul", "noul": 0.92},
    "urgency": {
      "type": "score",
      "score": 1.2,
      "legend": {"0": "No urgency stated", "1": "Wants timely attention", "2": "Explicit critical deadline or blocking issue"},
      "probabilities": {"0": 0.1, "1": 0.6, "2": 0.3},
      "confidence": 0.4
    }
  }
}
```

Validate answer names and types, candidate membership, finite numbers, probability ranges, and probability sums within a documented floating-point tolerance. Validate score levels against the submitted rubric. Reject missing or malformed decision fields rather than fabricating a successful `other`, `none`, or zero score. Optional usage metadata must not determine routing.

### Bytedesk Diagnostic Endpoint (Implemented)

`SpringAIOllamaChatController` exposes anonymous **`GET /ollama/laya?message=...`** and **`POST /ollama/laya`**, consistent with the existing `/ollama` access policy. No login or authorization header is required. Use it only in a trusted local diagnostic environment; keep debug disabled in production. Required server settings:

```properties
bytedesk.debug=true
spring.ai.ollama.chat.enabled=true
spring.ai.ollama.base-url=http://127.0.0.1:11434
```

The controller inherits the existing chat-enabled condition; verify that it is enabled in the active profile. Keep the ordinary chat model configuration separate: do not set the chat model to `laya`.

Test via GET with a URL-encoded query parameter:

```bash
curl --get --fail-with-body --connect-timeout 3 --max-time 65 \
  http://localhost:9003/ollama/laya \
  --data-urlencode 'message=We were billed twice. Please refund the duplicate. I need a human agent today.'
```

POST with a JSON body remains supported:

```bash
curl --fail-with-body --connect-timeout 3 --max-time 65 \
  http://localhost:9003/ollama/laya \
  -H 'Content-Type: application/json' \
  -d '{"message":"We were billed twice. Please refund the duplicate. I need a human agent today."}'
```

- GET requires the `message` query parameter; POST accepts it in the JSON body. Both require a nonblank message with Java `String.length()` at most 1000. Use short English synthetic examples: GET query strings may appear in browser history, proxy logs, and access logs, so do not send customer data or secrets. This character bound is not tokenizer-based enforcement of the model's full 512-token budget; do not use it as a production input guard.
- The server fixes the model to `laya`, `keep_alive` to `10m`, and the three questions to `intention` (`choice`: consult/complaint/suggestion/other), `need_agent` (`noul`), and `urgency` (`score`: 0–2). Clients cannot select the destination, model, or rubric.
- The HTTP call uses the configured server-side Ollama base URL and `/v1/systemone`, with a 3-second connection timeout and 60-second read timeout. These diagnostic limits allow model loading; they do not replace the proposed online routing budget.
- Success returns `JsonResult` with `code: 200` and the native decision response in `data`, including available usage metadata. No confidence is fabricated for `noul`. The endpoint checks required answer types, choice membership, confidence/probability value ranges, and finite scores; full distribution/rubric validation remains part of the proposed business adapter.
- Invalid input returns HTTP 400; a disabled debug switch returns HTTP 403 and prevents inference. If the controller is disabled, the route is absent. Upstream HTTP errors, empty/invalid decision payloads, and unreadable JSON return HTTP 502; connection failures/read timeouts return HTTP 503. Upstream error bodies are not exposed. Both HTTP methods call Ollama using `POST /v1/systemone`.
- This endpoint does not persist labels, match tools, transfer to agents, change queues, or implement multi-provider switching.

Run the deterministic controller tests with:

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=SpringAIOllamaChatControllerTest test
```

The live smoke test is opt-in and sends only a fixed synthetic English message to loopback Ollama. With Ollama and `laya` already running locally, include it using:

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=SpringAIOllamaChatControllerTest -Dbytedesk.test.laya.live=true test
```

Verification: all 28 tests passed with the live flag enabled, including anonymous GET and POST requests, validation and debug gating for both methods, and MockMvc requests through the controller to the installed local model. Anonymous access with the method-security interceptor is covered separately. This does not claim a full application startup or a deployed end-to-end test.

## 3. Existing Integration Boundaries

Repository paths below are relative to the repository root; these are existing anchors, not new APIs.

| Existing surface | Verified behavior / design consequence |
| --- | --- |
| `modules/ai/.../service/IntentRecognitionHelper.java` | Tool-intent model path uses a structured callback and `BeanOutputConverter`; it is not a general conversation-classification entry point |
| `modules/ai/.../service/IntentRecognitionResult.java` | Carries `shouldCallTool`, **a list** of `matchedTools`, and `reason`; preserve multi-tool results |
| `modules/ai/.../robot_tool/RobotToolsSettingsEntity.java` | Recognition defaults off; `intentTimeoutMs` defaults to 1500 |
| `modules/ai/.../robot_tool/RobotToolIntentResolver.java` | Community SPI; without an implementation the caller uses empty context; do not add a community dependency on enterprise tool entities |
| `modules/core/.../thread/enums/ThreadIntentionTypeEnum.java` | `CONSULT`, `COMPLAINT`, `SUGGESTION`, `OTHER`; an enum is not proof of an active automatic-classification workflow |
| `modules/ai/src/main/resources/ai/providers.json` and `ai/models.json` | Ollama provider exists; decision models must stay out of TEXT chat-model selection |

In the abbreviated Java paths, `...` expands to `src/main/java/com/bytedesk/ai` or `src/main/java/com/bytedesk/core` for the corresponding module.

The knowledge-base `IntentionDetectionServiceImpl` implementation is commented out. Before enabling conversation labels or queue routing, identify and test the actual trigger, persistence, organization boundary, and downstream consumer. Map accepted `consult/complaint/suggestion/other` to the enum through an allowlist; an invalid response is not a valid `OTHER`.

## 4. Proposed Adapter and Routing Semantics

Use a small provider-neutral `DecisionModelClient` contract in `modules/ai`, selected by decision configuration rather than hard-coding `LayaClient` in the intent helper. A business `DecisionRequest` carries the task, bounded state, allowed labels/tools, and deadline; `DecisionResult` carries the normalized status, selected labels/tools or score, provider/model identity, and optional evidence with its semantics. Keep Laya-specific question DTOs inside the Laya adapter. A `RestClient`-based `LayaClient` can directly implement the contract; do not add redundant wrapper layers.

| Planned adapter | Protocol boundary | Integration status |
| --- | --- | --- |
| Ollama / Laya | Native `/v1/systemone`, as documented above | Diagnostic endpoint available; shared business adapter pending |
| Alibaba Cloud / `dashscope` | Verify the selected model/service API and implement native decisions or validated structured output | Planned API integration; exact model and endpoint to be confirmed |
| Zhipu / `zhipuai` | Verify the selected model/service API and implement native decisions or validated structured output | Planned API integration; exact model and endpoint to be confirmed |
| Jev or another provider | Its own verified API and capability profile | Extension candidate; not required for the first implementation |

This table does not claim Alibaba Cloud or Zhipu exposes `/v1/systemone` or a dedicated Laya-equivalent model. Reuse an existing provider client where its verified capabilities fit, but distinguish **native decision inference** from **chat-model structured classification**. The business contract must not require every provider to implement Laya's three primitives. Reject unsupported tasks explicitly. Missing native probabilities or confidence remain absent, not zero or invented values; a generated self-reported confidence must not be treated as a calibrated probability or substituted into Laya thresholds.

Within the Laya adapter, model choice criteria as `Map<String, String>` with nullable values, score criteria as `List<String>`, and noul criteria as an optional true/false map. Use a bounded JSON representation for structured state rather than an unchecked `Object` throughout the service. Laya's 512-token and 64-question limits do not become global limits for all providers.

Proposed flow:

```text
Existing intent preconditions + configured provider/model capability gate
  -> disabled / not eligible: unchanged existing path
  -> shadow: existing path alone controls behavior; compare selected provider without side effects
  -> active after approval: selected adapter -> validate -> provider/model/task-specific gates
       MATCH: supply validated model matches to existing match-mode logic
       NO_MATCH: valid negative model result; do not re-query LLM to overturn it
       ABSTAIN: unsupported/ambiguous/oversized input or unmet quality gates
       ERROR: transport, timeout, HTTP, or invalid-response failure
       ABSTAIN / ERROR: approved fallback within remaining deadline and privacy policy
```

- Preserve existing robot/LLM, recognition-enabled, and nonempty-tool preconditions. No eligible tools means no Laya request.
- **KEYWORD** stays keyword-only. **MODEL** uses model matches. **HYBRID** remains keyword OR model. A negative model result does not veto a legitimate HYBRID keyword match; making it a global veto would be a separate behavior change requiring approval.
- A valid, accepted `choice == none` means `NO_MATCH`, not failure. An uncertain `none` means `ABSTAIN`. Do not indiscriminately run fallback on every `none`.
- One choice returns one label and cannot replace `matchedTools` semantics. For Laya, the proposed multi-tool strategy is one `noul` per eligible tool, returning every accepted positive. Return `NO_MATCH` only when all candidates meet a calibrated negative gate; otherwise abstain on unresolved decisions. More than 64 Laya questions or an over-budget candidate set must not silently drop tools; preserve the old path until a tested batching/filtering policy is approved. Other adapters must preserve the same business multi-tool semantics using their supported outputs.
- Calibrate gates separately for every provider/model/task. For Laya these include positive/negative noul gates and choice probability, top-two margin, and concentration gates. Providers without native probabilities require their own evaluated acceptance policy; there is no approved universal `confidence >= 0.6` rule.
- Model output is not authorization. Validate configured tool bindings, organization scope, permissions, arguments, approval requirements, and invocation limits before execution. Arithmetic, counting, and date comparisons remain deterministic.

## 5. Proposed Configuration and Failure Handling

**These keys are not implemented; adding them to current properties files has no effect.**

| Proposed key | Proposed default | Meaning |
| --- | --- | --- |
| `bytedesk.ai.decision.enabled` | `false` | Off unless explicitly enabled |
| `bytedesk.ai.decision.mode` | `shadow` | Shadow comparison first; `active` needs approval and quality gates |
| `bytedesk.ai.decision.provider` | `ollama` | POC adapter; planned alternatives include `dashscope` and `zhipuai` |
| `bytedesk.ai.decision.model` | `laya` | POC model; use an approved model identifier for the selected provider |
| `bytedesk.ai.decision.base-url` | `http://127.0.0.1:11434` | POC endpoint only; switching providers requires its verified endpoint |
| `bytedesk.ai.decision.credential-ref` | `unset` | Organization-authorized secret reference; required for authenticated APIs, never an inline API key |
| `bytedesk.ai.decision.timeout-ms` | `1500` | Cap for the entire new online recognition path, including fallback |
| `bytedesk.ai.decision.ollama.warmup-timeout-ms` | `60000` | Ollama-only background warmup, never a visitor request |
| `bytedesk.ai.decision.ollama.keep-alive` | `10m` | Ollama-only residency request; memory pressure may still cause reloading |

Replace the earlier Laya-only proposal with this neutral `decision` namespace; neither version has been implemented, so no runtime migration or compatibility alias is claimed. Switching is an explicit configuration action, **not automatic cross-provider failover**. Validate provider, model, endpoint, credential reference, language/task capabilities, acceptance policy, and approved data destination together before activation. Unsupported providers, missing credentials, or mismatches must produce explicit configuration errors, never silently select Laya or send a key to a previous provider's endpoint.

The proposed admin selection should reuse authorized provider/credential management where appropriate while keeping decision selection independent of the chat model. Each request uses one consistent configuration snapshot; switching affects subsequent requests, records the provider/model/version, and supports rollback to the previous approved configuration. New models must pass evaluation and shadow gates before active traffic; no business-routing code rewrite should be necessary for an already adapted provider.

For enabled traffic, use a single deadline capped by both the proposed online limit and any positive `RobotToolIntentContext.intentTimeoutMs`. The selected provider and fallback share the remaining time; do not spend 1500ms twice or retry a failed decision blindly. Set underlying HTTP connect/read timeouts and cancel outstanding work on deadline. Disabled traffic retains existing behavior.

For Ollama, warm up separately and check decision-service readiness. If loading fails or the model has been evicted, skip the optional decision path rather than allowing a 60-second visitor wait. A warmup request must actually run inference; `keep_alive` alone is not a readiness check. Do not send these Ollama-only fields to cloud APIs; check their authentication, quotas, and availability separately.

Surface typed transport/validation failures, sanitized warning logs, and metrics for latency, timeout, abstention, negative decisions, and fallback. Avoid logging customer text or high-cardinality identifiers as metric labels. Shadow evaluation must use bounded capacity and cannot invoke extra tools or change labels, queues, or the visitor result.

Only approved destinations may receive state, including shadow and fallback calls. If a deployment requires local-only processing, an external LLM is not an acceptable fallback; agree on a local model, existing rules, or human workflow before activation. Do not expose Ollama directly to the public network.

The implemented diagnostic endpoint permits anonymous local testing, applies debug-mode gating and input limits, and does not access organization resources. Any later organization-resource access requires explicit authentication and organization authorization. Business integration must not depend on publicly exposing this endpoint. A handoff score is only a recommendation; actual workgroup selection and queue admission remain existing business responsibilities.

## 6. Validation Plan

Proposed coverage: all three answer types; criteria with nullable description values; empty/unknown candidates; malformed and out-of-range numbers; 512-token boundaries; language bypass; no-tool and multi-tool requests; KEYWORD/MODEL/HYBRID regression; accepted `none` versus abstention; HTTP 4xx/5xx, timeout and cancellation; local-only fallback; shadow side-effect isolation; default-off rollback.

Add shared contract tests for every adapter and configuration-switch tests across Ollama, `dashscope`, and `zhipuai`: unchanged intent/tool semantics, provider-specific input budgets, absent probability fields, unsupported capabilities, missing credentials, endpoint/key pairing, cloud 401/429 errors, no unauthorized cross-provider fallback, configuration snapshot consistency, and rollback. Mocked adapters verify switching logic but do not prove real provider support; each API adapter needs separate approved-model integration and quality evidence before being listed as available.

Separate mocked contract tests from real-model evaluation. Pin the model digest, Ollama version, hardware, rubric, and dataset version. Report macro-F1/per-class recall, tool-match precision/recall, false tool activation, automation coverage, fallback rate, and warm/cold p50/p95/p99 end-to-end latency. Report quality and coverage together; rejecting every request is not a useful success.

For comparison with Jev, use the same permitted dataset and workflow, inspect each provider's actual contract, and compare measured quality and total operating cost. Similar API style is not proof of feature parity.

After implementation is approved, use JDK 21 and run from the repository root:

```bash
./starter/mvnw -f pom.xml -pl modules/ai -am -DskipTests install
./starter/mvnw -f pom.xml -pl modules/ai test
```

After the proposed `LayaClientTest` exists:

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=LayaClientTest test
```

These commands target the proposed business integration and `LayaClientTest`, not the already implemented diagnostic tests described above. The pending plan is stored at `docs/plans/2026-10-18-laya-intent-routing-plan.md` and is not published as a site page.

## References

- [Laya repository: checkpoints, language coverage, SDK limits](https://github.com/NandhaKishorM/laya)
- [Ollama Laya: API contract and default-checkpoint limits](https://ollama.com/library/laya)
- [Hugging Face model](https://huggingface.co/convaiinnovations/laya) and [demo](https://huggingface.co/spaces/convaiinnovations/laya-demo)
- [TypeSafe introduction](https://docs.typesafe.ai/introduction) and [Jev quick start](https://docs.typesafe.ai/introduction/quickstart)

Published hardware benchmarks and calibration figures are vendor-specific observations, not verified Bytedesk results or Chinese-language guarantees. Do not send private customer data to external demos.
