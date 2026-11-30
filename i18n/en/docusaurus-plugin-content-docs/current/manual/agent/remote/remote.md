---
sidebar_label: Remote Assist
sidebar_position: 6
---

# Starting Remote Assist

From the chat workspace, agents can start remote assist directly from the toolbar below the message input: view the customer's screen in real time and, after the customer approves, control their keyboard and mouse to resolve the issue.

![Toolbar remote button](/img/manual/remote/toolbar-button.png)

## Prerequisites

- **Edition**: Enterprise or Platform; the button is not shown in the Community edition
- **Server switch**: the administrator has enabled `bytedesk.remote.enabled` in `remote.properties` (for Docker deployments, `BYTEDESK_REMOTE_ENABLED=true` in `.env`)
- **Visibility**: the administrator has not disabled the `remote` button in quick reply settings
- **Conversation type**: the button is hidden in group and robot conversations

If the button is missing, confirm these settings with your administrator first.

## Starting a session

### Option 1: enter the customer's 6-digit code

1. Ask the customer to open the remote app on their device and read out the 6-digit invitation code
2. Click the **Remote Assist** button in the toolbar to open the panel
3. On the remote assist panel, enter the 6-digit code (keep leading zeros) and click **Connect**

![Enter invitation code](/img/manual/remote/connect-code.png)

### Option 2: invite the current conversation

1. In a one-on-one conversation, click **Remote Assist** in the toolbar
2. Click **Invite current conversation**; the system creates a one-time invitation bound to this conversation and shows a combined code
3. Send the combined code to the customer (copy and send it yourself — the system never writes it into the chat history automatically)
4. The customer pastes the code on the **Share this device** tab of their remote app and clicks **Share desktop**

![Invite current conversation](/img/manual/remote/invite-thread.png)

## Confirmation on the customer side

Before sharing starts, the customer's device shows a **native confirmation dialog** that clearly displays:

- The server address of the connection
- The display and resolution that will be shared
- The scope of sharing (whether keyboard and mouse control is included)

Sharing starts only after the customer clicks **Allow**. When the agent requests keyboard and mouse control, a **second confirmation** appears on the customer's device; control is granted only after an explicit approval.

:::tip Important
Sharing and control are two separate approvals. The customer can share the screen without granting control, and can revoke control at any time while continuing to share.
:::

![Host consent dialog](/img/manual/remote/host-consent.png)

## Viewing and controlling the screen

Once connected, the agent sees the remote screen:

![Viewer screen](/img/manual/remote/viewer-screen.png)

| Action | Description |
| --- | --- |
| View screen | Watch the customer's shared display in real time |
| Request control | Click **Request keyboard/mouse control** and wait for approval |
| Keyboard and mouse | After approval: move, click, scroll, and type (whitelisted keys only) |
| Fullscreen | Toggle the immersive view |
| End | Click **End assistance** or use the customer-side shortcut |

**Control restrictions** (by design):

- System-level shortcuts (such as `Cmd+Tab`, `Cmd+Q`) cannot be triggered remotely
- Lock-screen passwords, UAC secure desktop, and login screens cannot be controlled
- The customer can press `Ctrl/Cmd+Shift+F12` at any time for an emergency stop

## Session states

The panel header shows the session state and control permission:

- **Waiting**: waiting for the customer's device to join or the P2P connection to establish
- **View only**: keyboard and mouse control has not been granted
- **Control enabled**: remote operation is possible
- **LAN-only notice**: without STUN/TURN, cross-network connections may fail; ask the administrator to configure ICE

## Ending a session

Either side can end the session:

- Agent: click **End assistance**
- Customer: click the end button, or press `Ctrl/Cmd+Shift+F12` for an emergency stop

Sessions also end automatically when the customer's window is hidden or minimized, the computer locks or sleeps, or the display configuration changes.

Enterprise deployments can click **Refresh audit** in the panel to review session events for quality checks and compliance.

## Receiving remote assist (being controlled)

The agent desktop client's remote assist panel only **controls a remote device** and no longer offers **Share this device**. To be assisted, use the remote app instead (Electron client only):

1. On the **Share this device** tab of the remote app, check system permissions (macOS requires Screen Recording + Accessibility)
2. Choose the display to share (required when multiple monitors are connected)
3. Show your 6-digit invitation code to the other party, or paste a received combined code to join
4. Approve sharing (and later control requests) in the native confirmation dialog

![Host share panel](/img/manual/remote/host-share.png)

:::info Platform limitations
Being controlled is supported on Windows, macOS (non-App Store build), and Linux X11. Wayland and Mac App Store builds are not supported; web clients can only act as the viewer.
:::

## FAQ

### The button is not shown?

Check in order: a valid enterprise license, `bytedesk.remote.enabled=true` on the server, a non-group/non-robot conversation, and that the administrator has not disabled the button in quick reply settings.

### Connection fails with a network error?

Cross-network connections (different LANs / over the internet) require STUN/TURN on the server. Without them, connections work only within the same local network.

### Sharing was approved but control does not work?

On macOS, the client needs the Accessibility permission under System Settings → Privacy & Security. When missing, the session automatically degrades to view-only; reconnect after enabling it to restore control.

### The session ended unexpectedly?

Hiding or minimizing the host window, locking the screen, sleeping, or changing the display configuration all end the session by design — this is a safety mechanism, not a fault.
