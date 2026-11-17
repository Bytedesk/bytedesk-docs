---
sidebar_label: Visitor Client
sidebar_position: 1
---

# Visitor Client Development Documentation

## Introduction

The Weiyu visitor client is used to help developers quickly integrate online customer service functionality into their applications, supporting multi-platform access including Web, iOS, Android, WeChat Mini Program, etc.

- Live visitor demo: [https://www.weiyuai.cn/reactdemo/](https://www.weiyuai.cn/reactdemo/)

## Visitor Client Chat Interface

The visitor client chat interface (ChatBox) is the core component for user interaction with customer service, providing rich functionality to ensure a good communication experience.

### Main Features

1. **Message Display**
   - Supports multiple message types: text, images, files, videos, product information, etc.
   - Message bubbles show sending status: sending, sent successfully, failed to send, etc.
   - Message timestamp display
   - Supports rich text content rendering

2. **Message Input**
   - Text input and sending
   - Emoji selector
   - Image upload functionality
   - File upload functionality
   - Input preview (other party can see what you're typing)

3. **Robot Interaction**
   - Intelligent robot responses
   - Common question recommendations
   - Similar question recommendations
   - Robot result evaluation (useful/useless feedback)
   - Robot conversation transfer to human customer service

4. **Message Function**
   - Message submission during non-working hours or when customer service is offline
   - Supports text and image messages
   - Message status tracking
   - Message reply display

5. **Service Evaluation**
   - Customer service actively invites evaluation
   - User-initiated evaluation
   - Rating and evaluation content submission
   - Mark whether the problem is solved

6. **Smart Tips**
   - Real-time input suggestions
   - Related question recommendations based on input keywords
   - Popular question display

7. **Message Operations**
   - Message copying
   - Image preview
   - File download
   - Context menu (right-click menu)

### Network Communication

The chat interface uses two communication methods:

1. **WebSocket (STOMP)** - Used for real-time message communication
   - Message sending and receiving
   - Status updates
   - Input preview
   - Online status maintenance

2. **HTTP Requests** - Used for non-real-time operations
   - Session initialization
   - Historical message retrieval
   - File upload
   - Evaluation submission
   - Message submission

### Customization Configuration

The visitor client supports various customization configurations:

1. **Theme Settings**
   - Light/dark mode switching
   - Custom navigation bar color
   - Custom background color and text color

2. **Multi-language Support**
   - Built-in multi-language support
   - Optional languages: Chinese, English, etc.

3. **Interface Layout**
   - Navigation bar show/hide
   - Wide/narrow screen adaptation
   - Right panel show/hide

4. **Feature Switches**
   - Message function switch
   - Evaluation function switch
   - Robot function switch
   - File upload switch

### Context Communication

To provide more intelligent service, the visitor client collects and utilizes the following context information:

1. **Visitor Information**
   - UID
   - Nickname
   - Avatar
   - VIP level
   - Custom fields

2. **Browsing Information**
   - Browser type
   - Operating system
   - Device information
   - Source page
   - Page title

3. **Session Information**
   - Session ID
   - Session type
   - Historical messages

### Technical Implementation Details

1. **State Management**
   - Uses Zustand to manage global state
   - Centralized management of message list, visitor information, and other states

2. **Message Processing**
   - Message sending queue
   - Message status tracking
   - Message retry mechanism

3. **Real-time Preview**
   - Uses debounce technology to optimize real-time preview
   - Intelligent input suggestions

4. **Network Fault Tolerance**
   - WebSocket disconnection and reconnection
   - Message sending failure retry
   - Network error prompts

5. **Security Processing**
   - Message content security detection
   - XSS protection
   - Sensitive information filtering

### Parameter Configuration

The visitor page parameters follow the serialized runtime `chatConfig`, `browseConfig`, and `theme`. Empty strings, `undefined`, and `null` are never written to the URL; the tables below list commonly used parameters and their current behavior.

#### Required Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| org | string | Enterprise UID |
| t | string | Session type. Common values: `0` one-to-one, `1` workgroup, `2` robot, `16` history |
| sid | string | Session ID. Depending on `t`: agent UID, workgroup UID, or robot UID |

#### Display & Theme Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| lang | string | Language, e.g. `zh-cn`, `zh-tw`, `en`, `ja-jp`, `ko-kr` |
| mode | string | Theme mode: `light`, `dark`, `system` |
| backgroundColor | string | Navbar background color, e.g. `#0066FF` |
| textColor | string | Navbar text color |
| title | string | Browser tab title of the chat page |
| navbar | string | Navbar visibility. `0` hides it; shown by default |
| navbarTheme | string | Navbar theme |
| qrcode | string | QR-code button visibility. Shown on desktop and hidden on mobile by default; `1`/`true` forces on, `0`/`false` forces off |
| threadDetail | string | Thread-detail button. Hidden by default; shown when `1`/`true`/`yes`/`on` |
| visitorProfile | string | Visitor-profile button. Hidden by default; shown when `1`/`true`/`yes`/`on` |
| preload | string | Preload marker; a reserved name, not forwarded into `extra` |
| loadHistory | string | Auto-load history messages when `1`; shorthand `history` also works |

#### Visitor & Business Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| uid | string | Internal system user ID; usually generated by the system, not set by integrators |
| visitorUid | string | Custom visitor unique ID; recommended to align with your business user ID |
| nickname | string | Custom visitor nickname |
| avatar | string | Custom visitor avatar URL |
| mobile | string | Custom mobile number |
| email | string | Custom email |
| note | string | Custom note |
| vipLevel | string | Visitor level |
| channel | string | Source channel. Prefer backend `ChannelEnum` constants, e.g. `WEB_VISITOR`, `WEB_FLOAT`, `WECHAT` |
| goodsInfo | string | Product info JSON string, see [Product Information Integration](../integration/goods_info.md) |
| orderInfo | string | Order info JSON string, see [Order Information Integration](../integration/order_info.md) |
| extra | string | Extra fields as a JSON string for custom business context |
| settingsUid | string | Settings UID, mainly for debugging or pinning a specific settings set |
| shopUid | string | Shop UID used to associate goods/order business info with a shop and forwarded with QR-code links |

#### Route Tag Parameter (tag routing)

| Parameter | Type | Description |
| --- | --- | --- |
| tags | string | Comma-separated route tag UIDs for workgroup text chat, e.g. `tags=1165809330159873,1165809330259874`. Tried in order during the first human assignment; misses fall back to `routingMode`. See [Tag Routing](./tag_routing.md) for format details and a worked example |

Format contract for `tags`:

- Values are route tag **UIDs** (case-sensitive), charset `A-Za-z0-9_-`, 1–64 chars each; at most 10 distinct UIDs; the decoded parameter may not exceed 1024 characters.
- URLSearchParams decodes once; values are never decoded twice. Empty entries are dropped and duplicates keep first occurrence order.
- The parameter name matches case-insensitively (`tags`/`Tags`) but only **one** occurrence is allowed; duplicate names, illegal characters, or over-limit values abort initialization with an error instead of silently meaning "no tags".
- The parameter only feeds the thread request's `routingTags` field; it never reaches `/init`, the visitor profile `tagList`, or `extra`. The snapshot is frozen at thread creation; editing the URL never reroutes an existing conversation.
- Effective for workgroup text chat (`t=1`) only; the `/chat/config` wrapper forwards and validates `tags` for its embedded messages iframe, other SDKs and channels must forward it themselves.

#### Session Behavior Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| forceNewThread | string | `1`/`true`/`yes`/`on` forces creating a new thread instead of reusing the active one. Combined with `tags`, only a genuinely new thread adopts new route-tag input |
| autoSendBizInfo | string | Whether `goodsInfo`/`orderInfo` are sent to the agent automatically. Sent by default; `0`/`false`/`no`/`off` switches to confirm-in-composer first |

#### Debug & Draft Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| debug | string | Debug mode; serialized as `debug=1` when the SDK boolean is `true` |
| draft | string | Draft/grayscale settings preview; serialized as `draft=1` when `true` |

#### Platform & Storage Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| originThreadUid | string | Platform service: source thread UID for user–merchant dispute tracing |
| originOrgUid | string | Platform service: source thread's organization UID |
| storeScope | string | Storage namespace isolation; `platform` suffixes this page's persist keys with `_PLATFORM` |

#### Browsing Context Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| browse | string | Browsing context JSON string, typically containing `referer`, `title`, `url` |

#### Custom Pass-through Parameters

Other non-empty `chatConfig` fields are still appended to the URL as `key=value` for business-custom parameters. Note that every parameter name listed above (including `tags` and `forceNewThread`) is a **reserved name** and is never merged into `extra`.

### Parameter Serialization Rules

To avoid "why is this parameter missing from the URL" confusion during integration, note:

1. Empty strings, `undefined`, and `null` never enter the final URL.
2. `debug`, `draft`, and `loadHistory` serialize as `debug=1`/`draft=1`/`loadHistory=1` only when the value is `true`.
3. `goodsInfo` and `orderInfo` should be JSON strings; in SDK embed mode, objects are `JSON.stringify`-ed automatically.
4. `extra` should be a JSON string; if it contains `goodsInfo` or `orderInfo`, the SDK removes those duplicates before writing the URL.
5. `browse` is merged and serialized from `browseConfig` into a single `browse` parameter, not split into separate query parameters.
6. When hand-writing URLs, URL-encode `title`, `browse`, color values, and any JSON content.

Example `browse` parameter:

```bash
https://chat.example.com/chat?org=df_org_uid&t=1&sid=df_wg_uid&title=Chat&browse=%7B%22referer%22%3A%22https%3A%2F%2Fwww.example.com%2Flanding%22%2C%22title%22%3A%22Landing%22%2C%22url%22%3A%22https%3A%2F%2Fwww.example.com%2Flanding%3Fsku%3D1001%22%7D
```

## Common Questions

### How to integrate with existing user systems? How to pass visitor information to the customer service client?

You can pass information from existing user systems to the customer service client through the following methods:

1. **URL Parameter Passing**: Pass user information through URL parameters when initializing the chat window

   ```bash
   https://chat.example.com?visitorUid=user123&nickname=Zhang San&avatar=https://example.com/avatar.jpg&vipLevel=2
   ```

## Advanced Usage

### Related Features

- [Historical Messages](./message_history.md) - Learn how to load and display historical chat records
- [Tag Routing](./tag_routing.md) - Learn how to route visitors to a designated agent via route tags
- [Product Information Integration](../integration/goods_info.md) - Learn how to pass product information to customer service
- [Order Information Integration](../integration/order_info.md) - Learn how to pass order information to customer service
- [User Information Integration](../integration/user_info.md) - Learn how to pass user information to customer service
- [Personalized Service](../integration/viplevel.md) - Learn how to provide differentiated services based on user levels
- [Internationalization](./i18n.md) - Learn how to support multiple languages
