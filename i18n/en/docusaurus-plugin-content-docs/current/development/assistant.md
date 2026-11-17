---
sidebar_label: Assistant
sidebar_position: 34
---

# Assistant (desktop agent console)

The Assistant is the AI copilot panel on the right side of the desktop agent workspace. It helps agents draft replies, summarize conversations, and decide next steps, while following a **Human-in-the-Loop (HITL)** flow: when the model wants to invoke a tool (e.g. search the knowledge base), the action is first paused and shown as a confirmation card. The tool only runs after the agent explicitly approves it.

This page describes the current desktop AssistantCopilot. Visitor-side dynamic suggestions and confirmation cards, write tools such as refunds or transfers, and automatic sending to visitors are outside this release.

## Getting started

1. Sign in to the desktop agent console and select a visitor conversation.
2. Open the Assistant in the right panel, click “设置”, and enable your personal model configuration.
3. Select a configured provider and its model. Optionally enable knowledge-base search and select one LLM knowledge base, then save.
4. Click “生成回复”, “总结问题”, or “下一步”, or ask a question in the Assistant input.
5. If a confirmation card appears, review the target, arguments, and expiry before approving or rejecting it.
6. Review the result. “填入输入框” copies a suggested reply to the visitor conversation's draft; it does **not** send it. Send through the normal conversation input only after checking the content.

The “发送” button inside the Assistant submits a question to the Assistant, not a message to the visitor. Feature availability also depends on the server version, enterprise feature availability, and account permissions.

> 📷 **Screenshot placeholder** — Assistant panel overview
>
> - Capture: the Assistant panel next to a conversation, showing the fixed action buttons and the dynamic suggestions toolbar.
> - Save to: `docs/static/img/develop/agent/assistant_panel.png`
> - Replace with: `![Assistant panel](/img/develop/agent/assistant_panel.png)`

## Capabilities

### Fixed actions

Three fixed actions are shown above the input box; they are disabled while the Assistant is busy:

| Action | Description |
| --- | --- |
| Generate reply | Draft a reply based on the current conversation |
| Summarize | Produce a concise summary of the visitor's issue |
| Next step | Suggest the next handling step |

*(Action buttons are labeled in Chinese in the UI: 生成回复 / 总结问题 / 下一步.)*

### Dynamic suggestions

Below the fixed actions, the toolbar shows up to three suggestions based on the current conversation:

- **FAQ** — up to two existing FAQ entries matched to the visitor's latest question.
- **Context actions** — for example, “让当前草稿更清晰” when the context-refresh request includes a draft.

Suggestions are refreshed on context change and disabled while a run is in progress. No match can result in “暂无建议”; the fixed actions remain available when idle. FAQ shortcuts are not a knowledge-base search result and should not be treated as proof that your selected knowledge base has already been searched.

### Free text & message menu

- Type a question in the input box to ask the Assistant directly.
- Press Enter to submit, or Shift+Enter for a new line.
- The “Ask AI” entry on message menus can quote a specific visitor message for context.

### Human-in-the-Loop execution

The Assistant supports one controlled, read-only tool: **knowledge-base search**. The flow is:

```text
Agent submits an action / suggestion / question
  → model analyzes
    ├─ no tool call → reply or handling suggestion
    └─ knowledge-base tool call → checkpoint + WAITING_CONFIRMATION
         → confirmation card (target, read-only arguments, expiry)
           ├─ approve → search result → model continues
           └─ reject → rejection feedback → model suggests an alternative
```

Approval applies only to the operation and arguments on that card, not to every subsequent tool call. A later proposal requires a separate decision. Arguments cannot currently be edited on the card, and an expired card must be refreshed before starting a new request.

While confirmation or search is pending, do not treat intermediate text as a verified final reply. Wait for the result and check the supporting information before copying or sending a draft.

> 📷 **Screenshot placeholder** — confirmation card
>
> - Capture: a WAITING_CONFIRMATION card with “确认执行 / 拒绝” buttons in the message flow.
> - Save to: `docs/static/img/develop/agent/assistant_confirmation.png`
> - Replace with: `![Confirmation card](/img/develop/agent/assistant_confirmation.png)`

### Cancel & timeout protection

- **Manual cancel** — when an active run is known to the page, the panel shows “取消”. After cancelling, use “刷新” to check the server's status.
- **Timeout handling** — the page polls active runs approximately every 15 seconds and attempts cancellation after approximately 60 seconds outside the waiting-for-confirmation state. Snapshot reads also trigger a server-side timeout check for recent active runs older than approximately 120 seconds.

These are recovery attempts, not a guarantee of cancellation at an exact time. They depend on connectivity and server state; waiting for confirmation uses the card's expiry instead. Cancellation does not roll back a completed operation or guarantee interruption of a model/search request already in flight.

### Reading the status

| Status shown in the UI | What to do |
| --- | --- |
| 等待确认 | Review the current confirmation card and choose “确认执行” or “拒绝” |
| 检索知识库执行中 / 助手处理中 | Wait for the result, or cancel when the button is available |
| 已取消 / 已过期 | Refresh the status, then start a new request if needed |
| Failed request | Read the error and fix the configuration or connection; if “继续生成回复” appears, it is a recovery entry, not a guarantee of success |

## Personal configuration

Each agent has an **independent configuration** per organization. The “我的助手设置” drawer lets every agent configure their own model and knowledge base without affecting others.

| Group | Fields |
| --- | --- |
| Model | enable, provider, model, temperature, topP, max tokens, extra instruction; recent-message count is a settings field with a current limitation noted below |
| Knowledge base | enable, single LLM knowledge base, show sources |
| Retrieval | search type (full-text / vector / mixed), topK, score threshold |

Configuration is **strict**: if the model is not configured or disabled, the Assistant returns a clear error and prompts the agent to open settings — it never silently falls back to a global default model. Changes take effect for the **next run**; the in-progress run keeps its frozen snapshot.

The model field offers entries from the selected provider and also accepts a model name. Saving a name does not prove that the provider supports that model or controlled tool calling; verify compatibility with your deployment. Vector or mixed retrieval also requires the corresponding search infrastructure.

**Current limitation:** “附带最近消息条数” can be saved, but the current backend still reads a fixed 20 recent conversation messages. Do not rely on setting it to 0 to exclude history. The frozen snapshot covers the model, generation parameters, extra instruction, knowledge base, and retrieval settings; complete history-control and recovery validation remain outstanding.

> 📷 **Screenshot placeholder** — personal settings drawer
>
> - Capture: the “我的助手设置” drawer with model / knowledge-base / retrieval sections.
> - Save to: `docs/static/img/develop/agent/assistant_settings.png`
> - Replace with: `![Assistant settings](/img/develop/agent/assistant_settings.png)`

## Admin view

When available to the account, the admin console's **Agent** page includes a “客服助手配置” tab. ProTable lists saved Assistant configurations in the organization, including the agent UID, model, knowledge base, retrieval settings, revision, and update time. “详情” opens a read-only drawer.

The current drawer does **not** support editing on behalf of another agent. Each agent maintains their own settings in desktop. Agents who have not saved a configuration may not appear in this list. Independent settings do not mean owner-only visibility: the admin list can display them.

> 📷 **Screenshot placeholder** — admin configuration tab
>
> - Capture: the “客服助手配置” ProTable tab under the Agent page.
> - Save to: `docs/static/img/develop/agent/assistant_config_admin.png`
> - Replace with: `![Admin config tab](/img/develop/agent/assistant_config_admin.png)`

## FAQ

### The Assistant is stuck in “processing” after a page refresh

Click “刷新” first to retrieve the server's current status, then use “取消” if available. If cancellation fails or the button is unavailable, check the connection and server errors rather than repeatedly approving the same card. Timeout handling is conditional and does not guarantee recovery of every interrupted run.

### What if the server restarted while a request was active?

Refresh before deciding what to do next. If a request reports a missing configuration snapshot, cancel it and start a new request with your current settings. Do not assume that every older or interrupted request can continue after an upgrade.

### Why must I approve the knowledge-base search?

The Assistant asks you to review a proposed tool operation before proceeding. Search uses the knowledge base selected in your personal configuration and frozen for that run; it is not necessarily the visitor conversation's robot knowledge base. Each approval applies to one proposal.

### I didn't configure a model — what happens?

The Assistant returns an explicit “not configured” error with a shortcut to settings. No request is sent to any fallback model.

### Will my settings affect other agents?

No. Settings are scoped by organization + agent, and changing your settings does not change another agent's configuration. The admin configuration list can show saved settings; its current details drawer is read-only.

## Adding screenshots

The four placeholders above cover the panel, confirmation card, personal settings, and admin list. Paths are relative to the repository root. After saving each image, replace its placeholder block with the suggested image Markdown and retain a descriptive alt text. Images are shared across locales; identify the UI language in the caption when necessary.

Use test conversations or redact visitor details, internal content, and account identifiers. Do not include provider credentials in screenshots. Until images are supplied, the placeholders are instructions, not broken image links.
