---
title: Weiyu Kanban Intro
sidebar_label: Weiyu Kanban Intro
sidebar_position: 1
description: Introduction to the Weiyu Kanban module — visual project management and built-in bug tracking for delivery teams
---

<!-- markdownlint-disable MD025 -->

# Weiyu Kanban

Weiyu Kanban is the project management module of the Weiyu collaboration platform. It puts **projects, tasks, and bugs on one board**: plan the work, move cards through the workflow, and keep every defect traceable from report to verification.

In short: **see the whole project on a board, and never lose a bug again.**

:::tip Module note
Weiyu Kanban is under continuous development; some capabilities ship in stages. Items marked "planned" are on the roadmap.
:::

## 📋 Multiple views of the same work

| View | What it is good for |
| ---- | ------------------- |
| Board | Move cards between columns; the fastest way to see status and bottlenecks |
| List | A compact task list for quick scanning and bulk edits |
| Gantt (planned) | Timelines, dependencies, and milestones |
| Calendar (planned) | Tasks laid out by due date |
| Dashboard | Progress, workload, and completion trends |

![Project list](/img/kanban/kanban-projects.png)

![Board view](/img/kanban/kanban-board.png)

## 📝 Task cards

![Task card](/img/kanban/kanban-task.png)

- **Rich content** — title, description, priority, due date, assignee, and labels.
- **Attachments and links** — keep the design file, the log, or the related ticket next to the task.
- **Subtasks and progress** — split work into steps and watch the progress bar fill up.
- **Comments** — discuss on the card instead of in a separate chat.
- **Move, duplicate, follow, delete** — the operations every team uses daily.
- **Custom fields** (planned) — add the attributes your process needs.

## 🐞 Bug tracking

The same board handles defects, so development and support work in one place.

- **Severity and priority** — blocker, critical, major, minor, with an independent priority field.
- **Lifecycle** — new → confirmed → in progress → resolved → verified → closed.
- **Reproduction details** — steps, expected vs. actual result, environment, and affected version (planned).
- **Traceable ownership** — reporter, assignee, and verification owner on every bug.
- **Duplicates and relations** — link a bug to the task or customer report it came from (planned).
- **Filters and saved views** — "my open bugs", "unverified fixes", "this release's defects" (planned).

## 👥 Projects, modules, and members

- **Projects** — one board per product, release, or service line.
- **Modules** — split a project into functional areas so cards land in the right place.
- **Member invites and roles** — invite teammates with the right level of access.
- **Workload view** (planned) — see who is overloaded before it becomes a delay.

## ⚙️ Workflow

- **Custom columns** — model your real process, not a fixed template.
- **Drag and drop** — moving a card is the status change.
- **WIP limits** (planned) — cap work in progress to expose bottlenecks.
- **Automation rules** (planned) — notify on transitions, auto-assign, and escalate stale cards.

## 🤖 What the AI assistant can do

- **Break down a task** — turn a one-line request into subtasks with owners.
- **Write acceptance criteria** — draft the definition of done for a card.
- **Classify and deduplicate bugs** — suggest severity, component, and existing duplicates.
- **Draft the weekly report** — what shipped, what is blocked, what needs a decision.
- **Risk alerts** — flag cards that are likely to miss their due date.

## 🔗 Works with the rest of Weiyu

- **Tickets** — turn a customer ticket into a bug or a task on the board.
- **IM** — convert a message thread into a card.
- **Weiyu Docs** — link the specification or release note that a card delivers.
- **Weiyu Todo** (planned) — sync personal to-dos with project cards.

## 🗺️ Roadmap

1. **Board, list, and task cards** — projects, modules, members, and the core card workflow.
2. **Bug tracking** — severity, lifecycle, reproduction fields, and verification.
3. **Planning views** — Gantt, calendar, workload, and dashboard reports.
4. **Automation and AI** — WIP limits, rules, task breakdown, and bug triage.

## 📱 Platforms

Web and desktop (Windows / macOS / Linux).

## ❓ FAQ

**Is it only for software teams?**

No. The same board runs marketing campaigns, hiring pipelines, service follow-ups, and any other process with stages.

**How is bug tracking different from the ticket system?**

Tickets handle customer conversations and service requests. Bugs are engineering work items on the board, and a ticket can be turned into a bug when it needs product or development involvement.

**Can we import an existing project?**

Import from spreadsheets is planned; the board, list, and card fields are being stabilized first.

**Does the AI change cards on its own?**

No. AI suggestions are drafts for a person to accept — nothing is written to a card without confirmation.

## 📌 Tips

- Limit work in progress before adding more people — the bottleneck is usually visible on the board.
- Put the reproduction steps in the bug card, not in a chat message that will be lost.
- Review the board at the end of each iteration and archive what is done.
