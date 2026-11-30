---
title: Remote Assist
description: Secure remote assistance module for desktop and web agents
sidebar_label: Remote Assist
sidebar_position: 20
---

## Overview

The Remote Assist module provides secure, consent-first remote desktop support. An agent can view a customer's screen and — only after explicit approval on the customer's device — control the keyboard and mouse to resolve issues directly, without leaving the chat window.

The module is built into the desktop agent client and the standalone remote web app. It is available in Enterprise and Platform editions and must be enabled on the server (`bytedesk.remote.enabled`).

![Remote assist overview](/img/manual/remote/overview.png)

## How a session works

1. The agent clicks the **Remote Assist** button in the chat toolbar.
2. The agent either enters the customer's 6-digit invitation code, or creates an invitation bound to the current conversation.
3. On the customer's device, a native confirmation dialog shows the server, display, and what will be shared. Sharing starts only after the customer explicitly approves.
4. The agent sees the shared screen in an in-app fullscreen overlay and can request keyboard and mouse control. Control requires a second explicit approval on the customer's device.
5. Either side can end the session at any time; the customer can also revoke control without ending sharing.

```text
Agent (viewer)                    Customer device (host, Electron)
     │                                     │
     │  6-digit code / thread invitation   │
     │──────────── connect ───────────────▶│
     │                                     │ native consent dialog
     │                                     │ (server + display + control scope)
     │◀────────── session created ─────────│  approve → screen sharing starts
     │                                     │
     │  REQUEST_CONTROL ──────────────────▶│  second local approval
     │◀────────────── control granted ─────│
     │  encrypted input events (P2P) ─────▶│
     │  REVOKE_CONTROL / TERMINATE ◀──────▶│
```

## Key features

- **One-time invitation codes** — 6-digit codes are valid for 5 minutes and can be used once; the combined thread credential is never written into chat history.
- **Two-step consent** — sharing and control are approved separately on the host device through native dialogs; nothing is shared silently.
- **Display selection** — on multi-monitor setups the customer chooses which display to share; one display per session.
- **Input guard with lease** — keyboard and mouse events pass through a main-process gate that validates session identity and a short-lived lease; revoked control immediately releases held keys and buttons.
- **Emergency stop** — `Ctrl/Cmd+Shift+F12` ends sharing instantly on the host, even if the interface is unresponsive.
- **Automatic session end** — sharing stops when the window is hidden or minimized, the computer locks or sleeps, or the display configuration changes.
- **Cross-client compatibility** — desktop and remote apps share the same protocol, so any viewer (web or Electron) can control any host (desktop or remote Electron client).
- **Audit trail** — session events are recorded for enterprise deployments for quality review and compliance.

## Security model

| Layer | Protection |
| --- | --- |
| Transport | HTTPS required in production (loopback HTTP allowed); dev builds may relax for local testing |
| Credentials | Invitation codes, host secrets, and session tokens are one-time and never persisted in the renderer |
| Consent | Native dialogs on the host; control is a separate approval from sharing |
| Input | Main-process guard validates session uid, sequence numbers, key whitelist, and lease expiry before injecting input |
| Platform | Screen Recording and Accessibility permissions are checked before sharing; missing Accessibility degrades to view-only |
| Lifecycle | Hide/minimize/lock/sleep/display-change all terminate the session |

Supported host platforms: Windows, macOS (non-App Store build), and Linux X11. Wayland and Mac App Store builds are not supported for being controlled; web clients can only act as the viewer.

## Configuration

The module is controlled by `remote.properties` (or `BYTEDESK_REMOTE_*` environment variables in Docker):

| Property | Default | Description |
| --- | --- | --- |
| `bytedesk.remote.enabled` | `false` | Master switch; when off, the button is hidden and APIs are rejected |
| `bytedesk.remote.invitation.ttl-minutes` | `5` | Invitation code validity window |
| `bytedesk.remote.invitation.max-connect-attempts` | `10` | Per-user connect attempts within the window |
| `bytedesk.remote.session.heartbeat-interval-ms` | `1500` | Session heartbeat interval |
| `bytedesk.remote.session.lease-max-ms` | `5000` | Maximum control lease per renewal |

When the master switch is off (fail-closed), the remote button is not displayed in the agent client and all `/api/v1/remote/**` endpoints return an error.

Cross-network connections require STUN/TURN (ICE) configuration, which is part of the enterprise module. Without ICE servers, connections work only within the same local network.

## Usage guides

- Agent guide: [Remote Assist in the chat toolbar](../manual/agent/remote/remote.md)
- Pricing: [Remote Assistance pricing](../price/remote-assistance.md)
