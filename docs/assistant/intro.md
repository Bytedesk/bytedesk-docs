---
title: Weiyu Assistant Intro
sidebar_label: Weiyu Assistant Intro
sidebar_position: 1
description: Introduction to the Weiyu Assistant module — an AI agent workbench built on DeepSeek Harness, where everything is a plugin
---

<!-- markdownlint-disable MD025 -->

# Weiyu Assistant

Weiyu Assistant is the AI agent workbench of the Weiyu collaboration platform, built on [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh). It follows the **everything-is-a-plugin** architecture: the model adapters, the tool registry, the session log, and even the agent loop itself are plugins — so every part can be replaced and extended without patching a core.

In short: **a general-purpose AI assistant that operates your whole workspace, and grows by adding plugins.**

:::tip Module note
Weiyu Assistant is under continuous development; some capabilities ship in stages. Items marked "planned" are on the roadmap.
:::

## 🧩 Everything is a plugin

DeepSeek Harness proves that an agent runtime can be assembled from composable layers. Weiyu Assistant inherits this and points it at the Weiyu platform:

- **Model adapters are plugins** — switch between DeepSeek, OpenAI-compatible endpoints, and local models from configuration.
- **Tools are plugins** — every model-facing capability (files, shell, web, tables, documents) registers into a scoped tool registry.
- **Skills are plugins** — reusable task instructions (Word, PowerPoint, Excel workflows, and your own) are discovered and loaded on demand.
- **The loop itself is a plugin** — the agent loop, session log, and approval policies can each be swapped by a patch.

## 🛠️ What the assistant can do

| Capability | What it means |
| ---------- | ------------- |
| Agent sessions | Streamed conversations with tools, plans, and approval gates |
| File operations | Read, edit, and organize files in a selected workspace |
| Command execution | Run shell commands and background jobs, sandboxed |
| Skills | Load on-demand instructions for documents, spreadsheets, and more |
| MCP | Connect external Model Context Protocol servers as tools |
| Subagents | Delegate work to child agents and collect results |
| Workflows | Run orchestration scripts that fan out to subagents |
| Task planning | Maintain a session-level todo list the model updates itself |
| Scheduled jobs | Run tasks on a schedule without a person present |
| Approvals | Dangerous operations pause for human confirmation |

## 🔌 Weiyu plugins

The assistant talks to the rest of the platform through plugins:

- **Ticket plugin** (planned) — create and query Weiyu tickets directly from a dsh plugin.
- **Admin Q&A** (planned) — a floating assistant panel in the admin console that answers questions over the current tenant's data, with a per-table "ask" button.
- **IM bridge** (planned) — invoke the assistant from a chat and return the result to the conversation.
- **Knowledge base** — ground answers in Weiyu knowledge bases.
- **Module links** (planned) — create to-dos, kanban cards, and drive files from assistant results.

## 🤖 Typical scenarios

- "Summarize this repository and list its main packages."
- "Pull last week's ticket volume by category and draft a report."
- "File a ticket for the bug we just discussed, with reproduction steps."
- "Every Monday at 9, send me the backlog summary."

## 📱 Platforms

Web, desktop (Windows / macOS / Linux); a mobile client is planned.

## 🗺️ Roadmap

1. **Workbench basics** — sessions, model configuration, file and command tools, approvals.
2. **Plugin ecosystem** — skills, MCP, subagents, workflows, and scheduled jobs.
3. **Weiyu integration** — ticket, IM, and knowledge-base plugins; admin Q&A panel.
4. **Multi-device** — desktop parity and the mobile client.

## ❓ FAQ

**How is this different from the existing AI Agent module?**

The AI Agent (robot) module answers customer conversations. Weiyu Assistant is a general-purpose agent workbench for staff: it operates files, runs commands, plans tasks, and calls Weiyu APIs through plugins.

**Which models does it use?**

Any provider you configure — DeepSeek, OpenAI-compatible endpoints, or locally deployed models. Nothing is hard-wired to one vendor.

**Is it safe to let an agent run commands?**

Capability execution goes through sandbox and approval policies; operations outside the policy pause for human confirmation before running.

**Where do sessions live?**

On your privately deployed Weiyu server. Session content is only sent to the model provider you configure.

## 📌 Tips

- Give the assistant a workspace, then describe the outcome — it plans the steps itself.
- Approve tool calls the first few times to see how it works; tighten the policy once you trust it.
- Turn recurring work into a scheduled job instead of asking again every week.
