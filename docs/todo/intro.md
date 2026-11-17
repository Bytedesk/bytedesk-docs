---
title: Weiyu Todo Intro
sidebar_label: Weiyu Todo Intro
sidebar_position: 1
description: Introduction to the Weiyu Todo module — calendar schedules, to-do lists, and AI reminders in one workspace
---

<!-- markdownlint-disable MD025 -->

# Weiyu Todo

Weiyu Todo is the scheduling module of the Weiyu collaboration platform. It keeps **the calendar and the to-do list in one place**: plan the day on the calendar, turn the plan into to-dos, and let the AI assistant create, remind, and summarize for you.

In short: **schedule on a calendar, get things done with a to-do list, and let AI keep the work moving.**

:::tip Module note
Weiyu Todo is under continuous development; some capabilities ship in stages. Items marked "planned" are on the roadmap.
:::

## 🗓️ Calendar

- **Month, week, and day views** — see a month at a glance, then zoom into a single day.
- **Color-coded schedule types** — meetings, customer visits, reminders, and deadlines each get their own color.
- **Jump to a date** — click a date to see everything scheduled for that day.
- **Create in place** — add a schedule or a to-do straight from the calendar, without switching pages.
- **Multi-device sync** — the same calendar on the web, desktop, and mobile clients.

![Todo calendar and list in the agent workbench](/img/manual/agent/todo.png)

## ✅ To-dos

| State | Meaning |
| ----- | ------- |
| Pending | Created or assigned to you, not started yet |
| In progress | Being worked on |
| Done | Completed and archived |

- **Priority and due date** — sort the day by what matters most.
- **Owner and collaborators** — assign a to-do to yourself or a teammate.
- **Linked context** — keep the chat, ticket, document, or customer record the to-do came from.
- **Quick actions** — view details, mark done, update progress, or delete.
- **Checklists and subtasks** (planned) — split a large item into small, trackable steps.

## 🤖 What the AI assistant can do

- **Create from plain language** — "remind me to follow up with customer A tomorrow at 10" puts the schedule on your calendar.
- **Extract follow-ups from conversations** — read a chat or a call summary and turn promises into to-dos.
- **Smart reminders** — remind you before a deadline and resurface overdue items.
- **Daily briefing** — every morning, list today's schedules and the to-dos that need attention.
- **Weekly summary** (planned) — what was done, what slipped, and what needs a decision.
- **Meeting prep** (planned) — pull the related documents and history before a meeting.

## 🔗 Works with the rest of Weiyu

- **IM** — turn a message into a to-do with one click.
- **Tickets** — follow-up tasks stay attached to the ticket they belong to.
- **Weiyu Docs** — link the document a to-do depends on.
- **Weiyu Kanban** (planned) — push a personal to-do onto a project board.

## 🗺️ Roadmap

1. **Calendar and to-do basics** — month/week/day calendar, to-do states, priorities, and due dates.
2. **Collaboration** — shared schedules, assignment, comments, and reminder channels (in-app, email, IM).
3. **AI scheduling** — natural-language creation, follow-up extraction, daily briefing, and weekly review.
4. **Cross-module links** — to-dos generated from chats, tickets, and documents; push to Kanban.

## 📱 Platforms

Web, desktop (Windows / macOS / Linux), and mobile (Android / iOS).

## ❓ FAQ

**Do I need other modules to use it?**

No. The calendar and to-do list work on their own. The cross-module links (IM, tickets, documents, Kanban) light up as those modules are enabled.

**Can a to-do be shared with teammates?**

Yes — a to-do can carry an owner and collaborators. Shared calendars and assignment are rolling out in stages.

**Are reminders sent outside the app?**

In-app reminders are the default. Email and IM reminders are part of the collaboration phase.

**Where is the data stored?**

On your privately deployed Weiyu server, in the same database as the rest of the platform. Calendar content is only sent to a model provider when you explicitly use an AI feature.

## 📌 Tips

- Capture follow-ups the moment they are promised — a to-do created during a conversation never gets lost.
- Use the calendar for time-bound work and the to-do list for everything else; the two stay in sync.
- Review the pending list at the end of the day and set priorities for tomorrow.
