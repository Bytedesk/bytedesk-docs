---
sidebar_label: Tag Routing
sidebar_position: 29.5
---

# Tag Routing (routing by visitor attributes)

Tag routing directs a workgroup conversation to a **designated agent** when the visitor arrives with specific route tags. It only takes effect during **human assignment**: tags are tried first, and if no bound agent is available, the conversation falls back to the workgroup's configured routing mode (`ROUND_ROBIN`, `LEAST_ACTIVE`, …) exactly as before. The switch is off by default, and visitors without route tags notice no change.

This page serves two audiences: product managers can start with [Configuration steps](#configuration-steps); developers should also read [Visitor URL contract](#visitor-url-contract), [Thread request and admin APIs](#thread-request-and-admin-apis), and [Implementation internals](#implementation-internals).

*(The admin console screenshots and some UI labels below appear in Chinese; English labels are given alongside where useful.)*

## How it works

```text
Visitor opens the chat URL with tags=uid-1,uid-2
  → the new thread stores an ordered tag snapshot
  → robot phase: tags are NOT used
  → first human assignment (initial human reception, the robot "transfer to agent"
    button, or a transfer keyword):
      tag routing enabled on the workgroup settings template?
        ├─ no  → original routingMode
        └─ yes → for each tag UID in snapshot order:
              valid ROUTE tag (same org, not deleted) with a binding?
              bound agent is a member of the serving workgroup, online, and has capacity?
                ├─ yes → assign to that agent through the existing accept/queue flow
                └─ no  → try the next tag
          all tags missed → original routingMode (queue / fallback / leave message)
  → once decided (hit, or entry into the normal queue/manual pool/leave message),
    the thread is never re-evaluated by tags
```

Key properties:

- Ordering matters: tags are tried in URL order, and the first available bound agent wins.
- Membership is checked against the **actual serving workgroup**, never trusted from configuration alone.
- `MANUAL` routing mode always stays manual — tags never auto-assign in MANUAL mode.
- The tag snapshot is frozen when the thread is created; refreshing or editing the URL never reroutes an existing conversation.

## Configuration steps

### Step 1 — Create a route tag

In the admin console, open **Customer Service → Tag** (客服 → 标签) and create a tag of type **Route Tag** (路由标签). Only `ROUTE`-type tags participate in routing; thread/visitor/customer tags are ignored.

The tag **UID** — not its display name — is used in URLs and bindings. Renaming a tag therefore never breaks routing links, while deleting and recreating a tag produces a new UID, and old links stop matching. The route-tag selector in Step 2 shows the UID beside each tag name.

> 📷 **Screenshot placeholder** — Creating a route tag
>
> - Capture: the tag creation drawer with type「路由标签」(Route Tag) selected.
> - Save to: `docs/static/img/develop/workgroup/tag_route_type.png`
> - Replace with: `![Creating a route tag](/img/develop/workgroup/tag_route_type.png)`

### Step 2 — Enable the switch and bind tags to agents

Bindings are stored on the **shared workgroup settings template** (`tagAgentBindings`: route tag UID → agent UID). **Every workgroup that references the same template shares the same bindings**; a given route tag therefore always points to the same agent.

Two equivalent entry points:

- **Workgroup settings → Route tab** (enterprise/platform editions): open **Customer Service → Workgroup → Workgroup Settings** (客服 → 工作组 → 工作组设置), select a settings template, then open the **Route** (路由配置) tab. Enable **Enable visitor tag routing** (启用访客标签路由), add rows in **Route tag bindings** (路由标签绑定), and persist with the top-right **Save** button.
- **Workgroup Routing page** (community edition): open **Customer Service → Workgroup → Workgroup Routing** (客服 → 工作组 → 工作组路由), select a workgroup, toggle the switch, and maintain the same binding table. Changes are saved immediately to the settings template referenced by that workgroup.

Save-time validation checks that the tag is a non-deleted `ROUTE` tag of the same organization, and that the agent exists, is not deleted, and belongs to the same organization. The agent does **not** have to be a workgroup member at save time — membership is re-checked at routing time against the actual serving workgroup.

> 📷 **Screenshot placeholder** — Route tab: switch and bindings (workgroup settings)
>
> - Capture: the Route tab with the「启用访客标签路由」switch on and the route-tag binding table below it.
> - Save to: `docs/static/img/develop/workgroup/tag_bindings_settings.png`
> - Replace with: `![Route tab switch and bindings](/img/develop/workgroup/tag_bindings_settings.png)`

> 📷 **Screenshot placeholder** — Workgroup Routing page (community edition)
>
> - Capture: the Workgroup Routing visualization page with a workgroup selected, the tag-routing switch, and the binding table.
> - Save to: `docs/static/img/develop/workgroup/tag_bindings_routing_page.png`
> - Replace with: `![Workgroup Routing page bindings](/img/develop/workgroup/tag_bindings_routing_page.png)`

Because the switch and the bindings live on the shared template, enabling the switch affects **all workgroups using that template**, and routing still validates the bound agent against each actual workgroup's members.

### Step 3 — Append route tags to the visitor chat URL

Add a single `tags` parameter with comma-separated route tag UIDs:

```text
https://chat.example.com/chat?org=df_org_uid&t=1&sid=df_wg_uid&tags=vip,af_team_1
```

The visitor web app validates the parameter, keeps it out of `/visitor/api/v1/init`, and sends it only as `routingTags` in the thread request. The `/chat/config` wrapper forwards and validates `tags` for its embedded messages iframe; other SDKs and channels must preserve the parameter themselves (see [Scope and limitations](#scope-and-limitations)).

### Step 4 — Verify end to end

1. Bring the bound agent online and available (below their concurrent-conversation limit).
2. Open the URL from Step 3 as a new visitor, then request a human agent — via initial human reception, the robot's transfer button, or a transfer keyword.
3. The conversation should be assigned to the bound agent. Taking the agent offline or filling their capacity should fall back to the configured routing mode.

> 📷 **Screenshot placeholder** — Visitor URL with route tags
>
> - Capture: the visitor chat page opened with `tags=...` in the address bar, and the resulting conversation assigned to the bound agent.
> - Save to: `docs/static/img/develop/workgroup/visitor_url_tags.png`
> - Replace with: `![Visitor URL with route tags](/img/develop/workgroup/visitor_url_tags.png)`

## Worked example (tags parameter demo)

This example demonstrates the full flow with realistic values. Route tag UIDs are numeric strings generated by the system (shown in the admin route-tag selector as `name (uid)`); display names are for humans only and never appear in URLs.

### Setup

1. Two route tags exist in the organization:

| Tag name (admin display) | Tag UID | Bound agent |
| --- | --- | --- |
| VIP会员 | `1165809330159873` | 王经理 (agent UID `ag_wang`) |
| 售后专线 | `1165809330259874` | 李工 (agent UID `ag_li`) |

2. The serving workgroup `df_wg_uid` references a settings template with **Enable visitor tag routing** on, routing mode `ROUND_ROBIN`, and both 王经理 and 李工 are members of this workgroup.

### Visitor URL

```text
https://chat.example.com/chat?org=df_org_uid&t=1&sid=df_wg_uid&tags=1165809330159873,1165809330259874
```

When composing the URL, copy the UID from the selector's `name (uid)` label — only the numeric part inside the parentheses, without the name or parentheses. Keep the two UIDs comma-separated; their order is the fallback order.

### What happens

| Runtime state | Result |
| --- | --- |
| 王经理 online with capacity | Conversation assigned to 王经理 on first human assignment |
| 王经理 offline or at capacity, 李工 available | Falls through to 售后专线's binding; assigned to 李工 |
| Both unavailable | All tags missed → original `ROUND_ROBIN` assignment |
| `routingMode = MANUAL` | Tags skipped entirely; manual accept path as usual |

### Common mistakes

| URL | Result |
| --- | --- |
| `tags=VIP会员` | **Initialization error** — the display name contains characters outside `A-Za-z0-9_-`; the page rejects the parameter instead of treating it as "no tags" |
| `tags=9999999999999999` | Well-formed but unknown UID → a normal miss; falls back to `routingMode` without an error |
| `tags=1165809330159873&tags=1165809330259874` | **Initialization error** — the `tags` parameter may appear only once (case variants like `Tags` count as duplicates too) |
| `tags=1165809330159873,1165809330159873` | Duplicate UID → deduplicated to one entry; routing behaves as a single tag |
| `tags=1165809330159873,` | Trailing empty entry is dropped; behaves as a single tag, not an error |

## Routing rules and fallback

| Scenario | Behavior |
| --- | --- |
| Switch off / missing / historical `null` | Original routing flow, unchanged |
| Robot chatting, no transfer to human | Tags are not consulted |
| Tag missing, deleted, wrong type, or unbound | Try the next tag |
| Bound agent not a member of the serving workgroup, deleted, offline, unavailable, or at capacity | Try the next tag |
| All tags missed | Original `routingMode` (queue / fallback workgroup / leave message) |
| `routingMode = MANUAL` | Always manual; tags never auto-assign |
| Thread already queued, served, or closed | Never re-evaluated by tags |
| Outside service time | Follows the existing non-service-time path; tags do not bypass it |
| Infrastructure/persistence errors during assignment | Raised as real errors, never silently treated as a "miss" |

## Visitor URL contract

| Rule | Value |
| --- | --- |
| Parameter name | `tags` (matched case-insensitively; one parameter only) |
| Value | comma-separated route tag **UIDs**, e.g. `vip,af_team_1` |
| UID charset | `A-Za-z0-9_-`, case-sensitive |
| Per-UID length | 1–64 characters |
| Distinct UIDs | at most 10 |
| Decoded parameter length | at most 1024 characters |
| Normalization | trim, drop empty entries, deduplicate preserving first occurrence |
| Invalid input | duplicate parameter names (including case variants), illegal characters, or over-limit values → initialization error, not a silent "no tags" |

- The parameter is a **routing hint only**; it is never written to the visitor profile (`tagList`), `extra`, or `/visitor/api/v1/init`.
- Snapshot lifecycle: the ordered snapshot is stored when the thread is created. Refreshing, reconnecting, or changing the URL does not overwrite the snapshot or reroute the thread; only a genuinely new thread adopts new input.
- A well-formed but unknown UID is a normal "miss", not an error.

## Thread request and admin APIs

Visitor thread creation (`POST /visitor/api/v1/thread`) accepts an optional `routingTags` array:

```json
{
  "orgUid": "df_org_uid",
  "sid": "df_wg_uid",
  "type": "1",
  "visitorUid": "visitor-1",
  "routingTags": ["vip", "af_team_1"]
}
```

Omitting the field, sending `null`, or sending an empty array means "no routing hints"; old clients behave exactly as before. Responses keep the existing thread/message shape and never expose the snapshot or the evaluation flag.

Administrative operations reuse existing endpoints:

| Operation | Endpoint / field |
| --- | --- |
| Create / update route tags | `/api/v1/tag/create`, `/api/v1/tag/update` (`type: "ROUTE"`) |
| Query tags by organization | `/api/v1/tag/query/org` |
| Switch and bindings | `/api/v1/workgroup/settings/update` — `tagRoutingEnabled`, `tagAgentBindings` (map of route tag UID → agent UID) |

## Data model and migration

Liquibase changeset `db/changelog/migration/261113_add_workgroup_tag_routing.xml` (registered in `master.xml`); fresh installs rely on Hibernate schema generation with Liquibase as the incremental-upgrade backstop.

| Table | Column | Type | Purpose |
| --- | --- | --- | --- |
| `bytedesk_service_workgroup_settings` | `tag_routing_enabled` | boolean, default `false` | Master switch; `NULL` (historical rows) = off |
| `bytedesk_service_workgroup_settings` | `tag_agent_bindings` | varchar(2048) | JSON map: route tag UID → agent UID |
| `bytedesk_core_thread` | `routing_tag_snapshot` | varchar(1024) | Ordered snapshot frozen at thread creation |
| `bytedesk_core_thread` | `tag_routing_evaluated` | boolean | Whether the first human assignment was decided |

Rows created before the upgrade (null switch / null snapshot / null flag) simply stay on the original routing path. An earlier iteration also added `bytedesk_service_workgroup.tag_agent_bindings`; current code reads bindings only from the settings template, and the column is kept for rollback safety.

## Implementation internals

- `WorkgroupTagRoutingService#selectAgent` (modules/service, `routing_strategy`) implements candidate selection: guards (text chat only, switch on, not MANUAL, thread not chatting/closed, unevaluated, non-empty snapshot and bindings), then per-UID validation of the tag (organization, type, not deleted) and the agent (member of the serving workgroup, same organization, not deleted, online and available, capacity).
- `WorkgroupThreadRoutingStrategy` calls it during human assignment, covering initial human reception, the robot transfer button, and keyword transfer to human. The evaluation flag and the assignment result are committed together, messages are sent after commit, and same-thread requests are serialized with a row lock so a thread cannot be assigned twice.
- Snapshot fields are excluded from thread serialization and logs. `VisitorRoutingTags` (server) and `routingTags.ts` (visitor app) normalize input with the same limits.
- Validation status: focused backend/frontend tests and H2 migration tests pass; multi-database (MySQL/PostgreSQL/Oracle/KingBase) migration execution and full browser E2E are tracked in the implementation plan and not claimed here.

## Security and trust boundary

URL tags are client-forgeable hints — **not** identity, membership, or entitlement proof. Do not gate sensitive or VIP-only services on them; trusted scenarios require server-side authentication or a server-maintained mapping. Server-side checks (organization, tag validity, membership, availability) are always re-verified at routing time, regardless of what the client claims.

## Scope and limitations

- Workgroup **text chat** only. Phone and WebRTC calls are not covered; other SDKs and channels must forward the parameter themselves.
- Bindings are shared per settings template: one route tag maps to one agent across all workgroups using that template; per-workgroup overrides are not supported.
- No re-evaluation after the first human decision; a queued conversation does not wait for the bound agent to come online.
- Queue overflow, fallback workgroups, and leave-message behavior follow each entry point's existing semantics; a tag hit does not duplicate those side effects.

## FAQ

**Why is the visitor not routed to the bound agent?** Check in order: the serving workgroup's template has the switch on; the tag is a `ROUTE` tag in the same organization and not deleted; the binding exists; the bound agent is a member of that workgroup, online, available, and below capacity; the routing mode is not MANUAL; the thread was created after the `tags` parameter was added (snapshots are fixed at creation); the URL carries the tag UID (case-sensitive), not the display name; the parameter passes format validation.

**Can editing the URL reroute an existing conversation?** No. Only a genuinely new thread adopts new input.

**Can one tag point to several agents?** No. Bind one agent per tag and use multiple ordered tags for failover.

**Does this pollute visitor data?** No. Route tags never reach `/init`, the visitor profile `tagList`, or `extra`.

## Related docs

- [Routing](./routing.md) — workgroup routing modes
- [Queue](./queue.md) — queueing behavior after assignment
- [Chat](./chat.md) — visitor chat URL parameters
- [Robot](./robot.md) — robot reception and transfer to human
