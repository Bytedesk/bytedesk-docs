---
sidebar_label: Group Robot
sidebar_position: 88
---

# Group Robot (Mention & AI Reply)

Add existing AI robots to a group chat, mention them with `@`, and get a complete AI answer posted back into the group. Clicking a robot mention opens a read-only robot details drawer.

## Overview

- **Group robot management**: group owner/admins can add or remove robots from the group info drawer; regular members can view the list and mention them.
- **@ mention with autocomplete**: typing `@` in a group suggests *All*, group robots, and group members. Selecting a robot and sending the message triggers an AI reply.
- **One complete answer**: the robot posts a single full answer (prefixed with `@asker`), not a token-by-token stream.
- **Context aware**: the robot reads the latest 20 eligible group messages as conversation context.
- **Click-to-view details**: any `@robot` fragment inside a message is rendered as a highlighted link; clicking it opens a drawer with the robot's avatar, nickname, type, description and UID.

## Add a robot to a group

1. Open the group conversation
2. Click the group avatar/name to open the **Group Info** drawer
3. Find the **Group Robots** section and click **Add**
4. Pick a robot from your organization and confirm

![group_robot_add](/img/development/group_robot/group_robot_add.png)

Only robots with a usable LLM configuration can be added. A deleted robot is shown with an *Invalid* tag until it is removed.

## Mention the robot

1. Type `@` in the composer
2. Pick the robot from the suggestion list
3. Finish your question and send

The robot answers within about a minute (background worker schedule). The answer is visible to every group member.

![group_robot_mention](/img/development/group_robot/group_robot_mention.png)

Notes:

- `@All` and `@member` mentions are highlighted for humans but never trigger an AI reply
- Only robots that are still in the group will answer; a robot removed mid-flight cancels its pending answer
- Manually typed `@robot-nickname` text also works as long as the nickname matches a robot in the group

## Robot details drawer

Click the highlighted `@robot` fragment in any message to open the details drawer:

- avatar, nickname, robot type tag
- description
- UID

![group_robot_drawer](/img/development/group_robot/group_robot_drawer.png)

If the robot has been deleted, the drawer shows a placeholder instead of an error.

## How it works (technical)

- Mentions travel in the message `extra.mentions` field (`targetType/targetUid/label/start/end`).
- The AI module registers one execution task per mentioned robot (unique key: org + group + message + robot), so duplicate sends are idempotent.
- A background worker claims tasks with a lease, re-checks that the robot is still in the group, builds the 20-message context, calls the LLM, and broadcasts the answer as a normal group message.
- Group robot association is stored as `robot_uids` (CSV) on the group entity; the AI module owns validation via a fail-closed SPI (`GroupRobotValidator`).

## Permissions

| Action | Who |
| --- | --- |
| Add / remove group robots | Group owner / admins |
| View group robots, mention robots | All group members |
| Retry a failed robot answer | The asker or group admins |
