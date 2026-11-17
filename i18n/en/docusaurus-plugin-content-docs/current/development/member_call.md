---
sidebar_label: Member Call
sidebar_position: 90
---

# Member Audio/Video Call

1:1 audio and video calls between **colleagues** (organization members). Start a call from a colleague's profile page — or from an existing member chat — without leaving what you are doing. Incoming calls ring on **any page** of the desktop app.

## Overview

- **Colleague profile entry**: on the contact detail page, **Audio Call** / **Video Call** buttons dial the colleague directly; you stay on the contacts page
- **Chat toolbar entry**: the audio/video button in a member chat works as before — both entries share the same call session
- **Global incoming calls**: a call popup appears wherever you are (contacts, tickets, settings…), so calls are no longer missed outside the chat page
- **Accept / reject**: answer as audio or video, or reject; redial with either media type after the call ends
- **Call records**: every finished call is written into the member thread as a `WEBRTC_AUDIO` / `WEBRTC_VIDEO` message with duration and final status
- **Enterprise feature**: member calls require an enterprise/platform license; on community edition the buttons are disabled with a tooltip

## Prerequisites

| Item | Requirement |
| --- | --- |
| License | Enterprise or platform edition (community edition: buttons disabled) |
| Server | WebRTC stack enabled: Janus (media) + COTURN (NAT traversal) |
| Client | Desktop app, microphone permission (camera for video calls) |

## Start a call from the colleague profile

1. Open **Contacts** and click a colleague to open the detail page
2. Click **Audio Call** (or **Video Call**); the member thread is created/reused automatically and the outgoing call panel opens — the page itself does not navigate away
3. Wait for the colleague to answer

![member detail buttons](/img/development/member_call/member_detail_buttons.png)

![outgoing ringing](/img/development/member_call/outgoing_ringing.png)

## Answer a call on any page

When a colleague calls you, a ringing popup appears no matter which page you are on:

- **Accept**: answer the call
- **Reject**: decline; the caller sees a "rejected" panel with redial buttons

![incoming any page](/img/development/member_call/incoming_any_page.png)

## During a call

- Mute microphone, toggle camera (video calls), screen sharing (video calls)
- Hang up at any time; the other side is notified automatically

![call in progress](/img/development/member_call/call_in_progress.png)

## After the call: records and redial

- The member thread receives a call record message (type, duration, final status)
- The ended-call panel offers **Audio** / **Video** redial buttons — you can redial with a different media type than the original call

![ended retry](/img/development/member_call/ended_retry.png)

## Edition gating

| Edition | Buttons |
| --- | --- |
| Enterprise / Platform | Enabled |
| Community | Disabled with an "enterprise feature" tooltip |

![community disabled](/img/development/member_call/community_disabled.png)

## FAQ

**Q: The buttons are greyed out.**
A: Member calls are an enterprise feature. On community edition the buttons are disabled with a tooltip; the server also validates the license on call initiation.

**Q: Two colleagues call me at the same time.**
A: Only one active call is supported at a time. A new incoming call is ignored (logged) while a call is active; the caller's call eventually times out server-side.

**Q: Do calls work across pages / after logout?**
A: The call popup is mounted globally in the desktop dashboard, so it survives page navigation. Switching account or leaving the dashboard ends/clears the current call state.

## How it works (technical)

- Backend reuses the `MEMBER_CALL` scene of the existing WebRTC stack: invite/accept/reject/cancel/hangup endpoints, action authorization (`actorUid` must be caller/callee), and automatic `WEBRTC_AUDIO/VIDEO` record messages
- Invitation contract for member calls: `callType=WEBRTC` + `mediaType=AUDIO|VIDEO`; the server derives `scene=MEMBER_CALL` from the member thread
- The desktop client keeps one global call session (zustand store) and a global call handler mounted in the dashboard; the chat page delegates to the same session instead of owning its own modal
- Signaling (`INVITE/ACCEPT/REJECT/CANCEL`) is delivered over MQTT events; race conditions (late signals, duplicate invites, account switches) are guarded by callUid checks and terminal-state suppression
- Media flows through Janus videoroom; recordings (caller side for member calls) are uploaded and indexed automatically
