---
sidebar_label: Product/Order Callback
sidebar_position: 2
---

# Product/Order Callback

- Uniapp GitHub Demo: [bytedesk-uniapp](https://github.com/Bytedesk/bytedesk-uniapp)
- Uniapp Gitee Demo: [bytedesk-uniapp](https://gitee.com/270580156/bytedesk-uniapp)
- Android GitHub Demo: [bytedesk-android](https://github.com/Bytedesk/bytedesk-android)
- Android Gitee Demo: [bytedesk-android](https://gitee.com/270580156/bytedesk-android)
- iOS GitHub Demo: [bytedesk-ios](https://github.com/Bytedesk/bytedesk-swift)
- iOS Gitee Demo: [bytedesk-ios](https://gitee.com/270580156/bytedesk-swift)
- Flutter GitHub Demo: [bytedesk-flutter](https://github.com/Bytedesk/bytedesk-flutter)
- Flutter Gitee Demo: [bytedesk-flutter](https://gitee.com/270580156/bytedesk-flutter)

This page is for integrator developers. It explains how to listen for message bubble click events fired by the visitor chat window inside a UniApp, WeChat Mini Program, or iframe host page, and how to open your own product or order detail page when the user taps a product or order message.

Applicable scenarios:

- The user taps "Contact Support" on a product detail page, the product card is echoed in the chat, and tapping the card again navigates back to the product detail page
- The user taps "Contact Support" on an order detail page, the order card is echoed in the chat, and tapping the card navigates to the order detail page
- Embedding the Bytedesk chat page into a UniApp or WeChat Mini Program web-view, or into a business system iframe

## How It Works

The whole callback chain has three steps:

1. The user taps a product or order message card in the chat window
2. The chat page sends a `MESSAGE_BUBBLE_CLICK` callback notification to the host environment, carrying the tapped message type (GOODS / ORDER), the product or order uid, the message content, the resolved navigation path, and more
3. The host app / mini program / page receives the notification and opens its own product or order detail page based on the product or order uid and other callback information

In other words, the navigation target is entirely decided by the host — the chat page only reports "which message was tapped". The screenshots below show exactly this flow:

import goods_callback_click from '/img/callback/goods_callback_click.png';
import goods_callback_detail from '/img/callback/goods_callback_detail.png';

<img src={goods_callback_click} alt="Product message click" width="360" />
<img src={goods_callback_detail} alt="Product detail page" width="360" />

Left: the user taps the product card in the chat window. Right: the host app / mini program opens its own product detail page after receiving the callback notification.

import order_callback_click from '/img/callback/order_callback_click.png';
import order_callback_detail from '/img/callback/order_callback_detail.png';

<img src={order_callback_click} alt="Order message click" width="360" />
<img src={order_callback_detail} alt="Order detail page" width="360" />

Left: the user taps the order card. Right: the host opens its own order detail page after receiving the callback notification.

## Capability Overview

The visitor chat page sends an event to the host environment whenever any message bubble is tapped.

Currently supported host bridges:

- iframe: sent via window.parent.postMessage
- WeChat Mini Program: sent via wx.miniProgram.postMessage; if the chat page resolved a usable detail page path, it also calls wx.miniProgram.navigateTo directly to complete the navigation
- UniApp H5 (chat page embedded in a web-view): sent via uni.postMessage
- UniApp native app (App-Plus web-view): the chat page auto-loads the uni-webview-js runtime and sends via window.uni.postMessage or UniAppJSBridge.postMessage

The callback fires for every bubble tap. If the tapped message is a product or order message, the host can navigate to the corresponding detail page based on the event content; other message types (such as TEXT, IMAGE) can simply be ignored.

## Raw Event Format

The raw event emitted by the visitor side looks like this:

```typescript
interface RawMessageBubbleClickPayload {
    type: 'MESSAGE_BUBBLE_CLICK';
    uid: string;
    clickedMessageType?: string;
    content?: unknown;
    extra?: unknown;
    navigateToPath?: string | null;
    miniProgramDirectNavigateHandled?: boolean;
    position?: string;
    status?: string;
}
```

Field descriptions:

- type: always MESSAGE_BUBBLE_CLICK, indicating a "message bubble click event"
- clickedMessageType: the business type of the tapped message itself, e.g. GOODS, ORDER, TEXT
- content: the message content; usually a product object for product messages and an order object for order messages
- extra: extra message fields
- navigateToPath: the detail page navigation path resolved by the chat page from the message content; the message content is automatically appended as a payload parameter, so the host can use it directly (see resolution rules below)
- miniProgramDirectNavigateHandled: only present in the WeChat Mini Program environment; true means the chat page has already navigated directly to the detail page, so the host should ignore the event to avoid opening the detail page twice
- uid: message UID
- position: message position, usually left or right
- status: message status

## Recommended Normalized Format for the Host Side

In the host page, it is recommended to normalize the raw event into the following, easier-to-consume structure:

```typescript
interface MessageBubbleClickEvent {
    uid?: string;
    type?: string;
    content?: unknown;
    extra?: unknown;
    navigateToPath?: string | null;
    miniProgramDirectNavigateHandled?: boolean;
    position?: string;
    status?: string;
}
```

Where:

- event.type maps to clickedMessageType, e.g. GOODS, ORDER
- event.content is the business content of the tapped message
- event.navigateToPath passes through the top-level navigateToPath of the raw event and can be used for navigation directly

## Product and Order Message Content Structure

### Product message content example

```json
{
    "uid": "goods_001",
    "type": "GOODS",
    "title": "Lightweight Commuter Backpack",
    "image": "https://example.com/goods.jpg",
    "description": "A versatile backpack for daily commuting and short business trips.",
    "price": 399,
    "url": "https://example.com/goods/001",
    "tagList": ["New", "Free Shipping"],
    "quantity": 1,
    "shopUid": "shop_001",
    "navigateToPath": "/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001"
}
```

### Order message content example

```json
{
    "uid": "order_001",
    "type": "ORDER",
    "visitorUid": "visitor_001",
    "shopUid": "shop_001",
    "time": "2026-03-11 10:30:00",
    "status": "paid",
    "statusText": "Pending Shipment",
    "navigateToPath": "/pages/order/detail/index?type=order&orderUid=order_001&shopUid=shop_001",
    "goods": {
        "uid": "goods_001",
        "title": "Lightweight Commuter Backpack",
        "image": "https://example.com/goods.jpg",
        "price": 399,
        "quantity": 1,
        "navigateToPath": "/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001"
    },
    "totalAmount": 399,
    "shippingAddress": {
        "name": "Zhang San",
        "phone": "13800000000",
        "address": "100 Century Avenue, Pudong New District, Shanghai"
    },
    "paymentMethod": "Alipay"
}
```

Notes:

- If navigateToPath was passed in `goodsInfo` / `orderInfo` on the front end, the field is preserved in the message `content`
- In the WeChat Mini Program environment, when the visitor taps a product or order card, `navigateToPath` takes priority for the navigation
- It is recommended to include both `type` and business primary keys (such as `goodsUid`, `orderUid`, `shopUid`) in `navigateToPath`

## navigateToPath Resolution Rules

Before emitting the callback, the chat page resolves the detail page navigation path with the following priority and puts it into the top-level `navigateToPath` field:

1. Prefer the `navigateToPath` inside the message `content` (the legacy misspelling `naviateToPath` is also accepted)
1. If absent, fall back to the built-in default route by message type: GOODS navigates to `/pages/goods/detail/index`, ORDER navigates to `/pages/order/detail/index`
1. Other message types are not resolved; `navigateToPath` is null

Once a path is resolved, the chat page also automatically appends the message `content` as a `payload` parameter to the URL (an existing `payload` parameter gets overwritten), like this (illustrative; the actual `payload` is URL-encoded):

```text
/pages/goods/detail/index?payload={"uid":"goods_001","type":"GOODS","title":"Lightweight Commuter Backpack"}
```

So the host has two options:

- Simple: navigate directly with the top-level `navigateToPath` and parse the product or order data from the `payload` parameter in the detail page
- Custom: ignore `navigateToPath` and build your own route from fields such as `content.uid`

## 1. iframe Integration

If your business system is a plain web page, the simplest approach is to put the chat page into an iframe and listen for postMessage.

### 1. Build the chat URL

```javascript
const baseUrl = 'https://cdn.weiyuai.cn';

const goodsInfo = {
    uid: 'goods_001',
    type: 'GOODS',
    title: 'Lightweight Commuter Backpack',
    image: 'https://example.com/goods.jpg',
    description: 'A versatile backpack for daily commuting and short business trips.',
    price: 399,
    url: 'https://example.com/goods/001',
    tagList: ['New', 'Free Shipping'],
    quantity: 1,
    shopUid: 'shop_001',
    navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
};

const chatUrl = `${baseUrl}/chat?org=df_org_uid&t=1&sid=df_wg_uid&lang=en&navbar=0&visitorUid=visitor_001&nickname=${encodeURIComponent('Visitor')}&goodsInfo=${encodeURIComponent(JSON.stringify(goodsInfo))}`;
```

### 2. Embed the iframe

```html
<iframe
  id="bytedesk-chat"
  src="https://cdn.weiyuai.cn/chat?org=df_org_uid&t=1&sid=df_wg_uid&lang=en&navbar=0"
  style="width: 100%; height: 700px; border: 0;"
></iframe>
```

### 3. Listen for message click events

```javascript
const parseMaybeJson = (value) => {
    if (typeof value !== 'string') {
        return value;
    }

    const trimmed = value.trim();
    if (!trimmed) {
        return value;
    }

    if (
        (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
        try {
            return JSON.parse(trimmed);
        } catch {
            return value;
        }
    }

    return value;
};

window.addEventListener('message', (event) => {
    const payload = event.data;

    if (!payload || payload.type !== 'MESSAGE_BUBBLE_CLICK') {
        return;
    }

    const messageType = String(payload.clickedMessageType || '').toUpperCase();
    const content = parseMaybeJson(payload.content);

    if (messageType === 'GOODS' && content?.uid) {
        if (content.navigateToPath) {
            console.log('Product card custom navigation path:', content.navigateToPath);
        }
        window.location.href = `/goods/detail?id=${encodeURIComponent(content.uid)}`;
        return;
    }

    if (messageType === 'ORDER' && content?.uid) {
        if (content.navigateToPath) {
            console.log('Order card custom navigation path:', content.navigateToPath);
        }
        window.location.href = `/order/detail?id=${encodeURIComponent(content.uid)}`;
    }
});
```

## 2. Web SDK Integration (bytedesk-web)

If the host is a React / Vue / Svelte / vanilla JS web application, you can use the npm package `bytedesk-web` directly and receive the normalized event through the `onMessageBubbleClick` config option — no need to listen for postMessage yourself.

React example:

```tsx
import { BytedeskReact } from 'bytedesk-web/react';

<BytedeskReact
  chatConfig={{ org: 'df_org_uid', t: '1', sid: 'df_wg_uid' }}
  onMessageBubbleClick={(event) => {
    const messageType = String(event.type || '').toUpperCase();

    if (messageType === 'GOODS' && event.content?.uid) {
      // Open the host's own product detail page based on the product uid
      return;
    }

    if (messageType === 'ORDER' && event.content?.uid) {
      // Open the host's own order detail page based on the order uid
    }
  }}
/>
```

Vanilla JS (script tag) example:

```html
<script src="https://cdn.weiyuai.cn/embed/bytedesk-web.js"></script>
<script>
  new BytedeskWeb({
    chatConfig: { org: 'df_org_uid', t: '1', sid: 'df_wg_uid' },
    onMessageBubbleClick: function (event) {
      var messageType = String(event.type || '').toUpperCase();
      if (messageType === 'GOODS') {
        // Open the host's own product detail page
      }
      if (messageType === 'ORDER') {
        // Open the host's own order detail page
      }
    }
  }).init();
</script>
```

The callback parameter is the `MessageBubbleClickEvent` described above: `event.type` is the message type, `event.content` is the product or order object, and `event.navigateToPath` is the navigation URL with the `payload` parameter already appended.

See the [bytedesk-web SDK documentation](https://www.npmjs.com/package/bytedesk-web) for details.

## 3. UniApp Integration

The recommended UniApp approach:

- The index page builds the chatUrl
- Tapping "Open support session" navigates to a dedicated chat page
- The chat page opens the chatUrl in a web-view
- The chat page listens for message click events and navigates to the business detail page upon GOODS or ORDER

Both H5 and the native app (App-Plus) are supported:

- In H5, the chat page sends the event via uni.postMessage; the host H5 page can also listen for window message events directly
- In the native app, the chat page detects the environment through the UserAgent (Html5Plus / uni-app) or the `uniAppHost=1` parameter on the chatUrl, auto-loads the uni-webview-js runtime, and sends the event via `window.uni.postMessage` / `UniAppJSBridge.postMessage` (the official demo automatically appends `uniAppHost=1` to the chatUrl)

### 1. Build the chatUrl on the index page

```javascript
const baseHtmlUrl = 'https://cdn.weiyuai.cn';
const params = new URLSearchParams();
params.append('org', 'df_org_uid');
params.append('t', '1');
params.append('sid', 'df_wg_uid');
params.append('lang', 'en');
params.append('navbar', '0');
params.append('visitorUid', 'visitor_001');
params.append('nickname', 'Visitor');

params.append('goodsInfo', JSON.stringify({
    uid: 'goods_001',
    type: 'GOODS',
    title: 'Lightweight Commuter Backpack',
    image: 'https://example.com/goods.jpg',
    price: 399,
    quantity: 1,
    shopUid: 'shop_001',
    navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
}));

const chatUrl = `${baseHtmlUrl}/chat?${params.toString()}`;
```

### 2. Pass the chatUrl to the chat page

```javascript
uni.setStorageSync('visitor_uniapp_chat_page_url', chatUrl);
uni.setStorageSync('visitor_uniapp_chat_page_title', 'Product support session');
uni.navigateTo({
    url: '/pages/chat/index'
});
```

### 3. Open the chat page in a web-view

```vue
<template>
  <web-view
    v-if="chatUrl"
    :src="chatUrl"
    @message="handleWebViewMessage"
  />
</template>

<script>
export default {
    data() {
        return {
            chatUrl: ''
        }
    },
    onLoad() {
        this.chatUrl = String(uni.getStorageSync('visitor_uniapp_chat_page_url') || '')
    }
}
</script>
```

### 4. Listen for and normalize message click events

```javascript
const EVENT_NAME = 'MESSAGE_BUBBLE_CLICK';

const parseMaybeJson = (value) => {
    if (typeof value !== 'string') {
        return value;
    }

    const trimmed = value.trim();
    if (!trimmed) {
        return value;
    }

    if (
        (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
        try {
            return JSON.parse(trimmed);
        } catch {
            return value;
        }
    }

    return value;
};

function normalizeBubbleClickEvent(packet) {
    let candidate = packet;

    if (!candidate) {
        return null;
    }

    if (candidate.detail && candidate.detail.data) {
        return normalizeBubbleClickEvent(candidate.detail.data);
    }

    if (candidate.data && !candidate.type) {
        return normalizeBubbleClickEvent(candidate.data);
    }

    if (Array.isArray(candidate)) {
        for (const item of candidate) {
            const normalized = normalizeBubbleClickEvent(item);
            if (normalized) {
                return normalized;
            }
        }
        return null;
    }

    if (typeof candidate !== 'object') {
        return null;
    }

    if (candidate.type === EVENT_NAME) {
        return {
            uid: candidate.uid,
            type: candidate.clickedMessageType,
            content: parseMaybeJson(candidate.content),
            extra: parseMaybeJson(candidate.extra),
            navigateToPath: typeof candidate.navigateToPath === 'string' ? candidate.navigateToPath : '',
            miniProgramDirectNavigateHandled: Boolean(candidate.miniProgramDirectNavigateHandled),
            position: candidate.position,
            status: candidate.status
        };
    }

    if (candidate.uid && candidate.type) {
        return {
            uid: candidate.uid,
            type: candidate.type,
            content: parseMaybeJson(candidate.content),
            extra: parseMaybeJson(candidate.extra),
            navigateToPath: typeof candidate.navigateToPath === 'string' ? candidate.navigateToPath : '',
            miniProgramDirectNavigateHandled: Boolean(candidate.miniProgramDirectNavigateHandled),
            position: candidate.position,
            status: candidate.status
        };
    }

    return null;
}

// Simple duplicate-navigation guard: only one navigation per message (type + uid) within 1.5s
const recentNavigationKeys = new Map();
const shouldNavigate = (event) => {
    const key = `${String(event.type || '').toUpperCase()}::${event.uid || JSON.stringify(event.content)}`;
    const now = Date.now();
    const lastAt = recentNavigationKeys.get(key);
    if (typeof lastAt === 'number' && now - lastAt <= 1500) {
        return false;
    }
    recentNavigationKeys.set(key, now);
    return true;
};

function handleWebViewMessage(event) {
    const packets = event?.detail?.data || [];
    const normalized = normalizeBubbleClickEvent(packets);

    if (!normalized) {
        return;
    }

    // The chat page (WeChat Mini Program environment) already navigated to the detail page; the host ignores this to avoid opening it twice
    if (normalized.miniProgramDirectNavigateHandled) {
        return;
    }

    if (!shouldNavigate(normalized)) {
        return;
    }

    const messageType = String(normalized.type || '').toUpperCase();
    // Prefer the top-level navigateToPath (payload param already appended), then the custom path in the message content
    const customPath = String(normalized.navigateToPath || normalized.content?.navigateToPath || '');

    if (messageType === 'GOODS' && normalized.content?.uid) {
        uni.navigateTo({
            url: customPath || `/pages/goods/detail/index?payload=${encodeURIComponent(JSON.stringify(normalized.content))}`
        });
        return;
    }

    if (messageType === 'ORDER' && normalized.content?.uid) {
        uni.navigateTo({
            url: customPath || `/pages/order/detail/index?payload=${encodeURIComponent(JSON.stringify(normalized.content))}`
        });
    }
}
```

Notes:

- Prefer the top-level `normalized.navigateToPath` (the chat page has already appended the `payload` parameter), then the custom path in `normalized.content.navigateToPath`
- When the top-level `navigateToPath` already carries the `payload` parameter, there is no need to append it manually; you only need to append `payload` yourself when taking the fallback path
- Events with `miniProgramDirectNavigateHandled` set to true must be ignored to prevent the detail page from being opened twice

### 5. Parse payload on the product and order pages

```javascript
onLoad(options) {
    const payload = options?.payload;
    if (!payload) {
        this.goods = {};
        return;
    }

    try {
        this.goods = JSON.parse(decodeURIComponent(payload));
    } catch {
        this.goods = {};
    }
}
```

The order detail page handles this the same way, just replace goods with order.

## 4. WeChat Mini Program Integration

The WeChat Mini Program approach is similar to UniApp: open the chat page in a web-view and receive events through the message event on the host page.

### 1. Page structure

```xml
<web-view src="{{chatUrl}}" bindmessage="handleMessage"></web-view>
```

### 2. Page logic

```javascript
Page({
    data: {
        chatUrl: ''
    },

    onLoad() {
        const goodsInfo = {
            uid: 'goods_001',
            type: 'GOODS',
            title: 'Lightweight Commuter Backpack',
            image: 'https://example.com/goods.jpg',
            price: 399,
            quantity: 1,
            shopUid: 'shop_001',
            navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
        };

        const params = new URLSearchParams();
        params.append('org', 'df_org_uid');
        params.append('t', '1');
        params.append('sid', 'df_wg_uid');
        params.append('lang', 'en');
        params.append('navbar', '0');
        params.append('goodsInfo', JSON.stringify(goodsInfo));

        this.setData({
            chatUrl: `https://cdn.weiyuai.cn/chat?${params.toString()}`
        });
    },

    handleMessage(event) {
        const packets = event?.detail?.data || [];
        const normalized = normalizeBubbleClickEvent(packets);

        if (!normalized) {
            return;
        }

        // The chat page already navigated to the detail page; the host ignores this to avoid opening it twice
        if (normalized.miniProgramDirectNavigateHandled) {
            return;
        }

        const messageType = String(normalized.type || '').toUpperCase();
        const customPath = String(normalized.navigateToPath || normalized.content?.navigateToPath || '');

        if (messageType === 'GOODS' && normalized.content?.uid) {
            wx.navigateTo({
                url: customPath || `/pages/goods/detail/index?payload=${encodeURIComponent(JSON.stringify(normalized.content))}`
            });
            return;
        }

        if (messageType === 'ORDER' && normalized.content?.uid) {
            wx.navigateTo({
                url: customPath || `/pages/order/detail/index?payload=${encodeURIComponent(JSON.stringify(normalized.content))}`
            });
        }
    }
});
```

Notes:

- On the WeChat Mini Program side it is also recommended to reuse the normalizeBubbleClickEvent and parseMaybeJson methods from the UniApp section above
- The chat page calls wx.miniProgram.postMessage internally to deliver the click event to the host mini program page
- If the chat page resolved a usable detail page path, it navigates directly via wx.miniProgram.navigateTo and sets `miniProgramDirectNavigateHandled: true` on the event; the host should ignore such events to avoid opening the detail page twice
- When handling click events on the host side, keep the same priority: `navigateToPath` first, then fall back to the default route by message type

## 5. Routing by Message Type

The core host-side logic is deciding the navigation target by message type:

```javascript
function routeByMessageType(event) {
    const messageType = String(event.type || '').toUpperCase();

    if (messageType === 'GOODS') {
        return openGoodsDetail(event.content);
    }

    if (messageType === 'ORDER') {
        return openOrderDetail(event.content);
    }

    console.log('No navigation configured for the current message type:', messageType, event);
}
```

Recommendations:

- GOODS navigates to the product detail page
- ORDER navigates to the order detail page
- Other message types such as TEXT, IMAGE, FAQ can be ignored or tracked as analytics events

## 6. Recommended navigateToPath Conventions

It is recommended that business systems always include `navigateToPath` when passing `goodsInfo` / `orderInfo`, following these conventions:

- Product card: `/pages/goods/detail/index?type=goods&goodsUid=xxx&shopUid=xxx`
- Order card: `/pages/order/detail/index?type=order&orderUid=xxx&shopUid=xxx`
- If the order card embeds a product summary, pass `goods.navigateToPath` as well

Priority (consistent with the actual chat page resolution logic):

1. Use the `navigateToPath` inside the message content first
1. If absent, fall back to the built-in default route by message type: GOODS navigates to `/pages/goods/detail/index`, ORDER navigates to `/pages/order/detail/index`
1. After receiving the event, the host prefers the top-level `navigateToPath` (payload parameter appended) but may also ignore it and route on its own based on `content.uid`

## 7. End-to-End Integration Flow

### Product consultation flow

1. The business page builds the goodsInfo and assembles the chatUrl
2. The host opens the support chat page
3. The user sees the product card in the chat
4. The user taps the product card
5. The host receives the MESSAGE_BUBBLE_CLICK event
6. It identifies clickedMessageType (or the normalized event.type) as GOODS
7. It navigates to the business system product detail page

### Order consultation flow

1. The business page builds the orderInfo and assembles the chatUrl
2. The host opens the support chat page
3. The user sees the order card in the chat
4. The user taps the order card
5. The host receives the MESSAGE_BUBBLE_CLICK event
6. It identifies clickedMessageType (or the normalized event.type) as ORDER
7. It navigates to the business system order detail page

## 8. Caveats

### 1. Encode goodsInfo and orderInfo

If you concatenate URL strings manually instead of using URLSearchParams, be sure to run encodeURIComponent on the JSON string; otherwise Chinese characters, spaces, or special characters can break parameter parsing.

### 2. content and extra may be strings or already objects

After receiving the event, do not assume content is always an object; run it through parseMaybeJson first.

### 3. Put only the necessary fields into the URL

H5 URLs have a length limit. Recommended fields:

- Product primary key
- Product title
- Product image
- Price
- Quantity
- Shop primary key

The same applies to order information: prioritize the order primary key, order status, product summary, and shipping address.

If you use `navigateToPath`, also keep only the minimal fields needed for navigation to avoid overly long URLs.

### 4. Include navbar=0 by default

In embedded scenarios the host app usually provides the top navigation itself, so append by default:

```text
navbar=0
```

### 5. Listening entry points differ per host

- iframe: window.addEventListener('message', ...)
- Web SDK (bytedesk-web): the onMessageBubbleClick config option
- UniApp H5: the web-view @message event (window message events also work)
- UniApp native app: the web-view @message event (the chat page sends via the uni native bridge)
- WeChat Mini Program: the web-view bindmessage event

### 6. Prevent the detail page from opening twice

- In the WeChat Mini Program environment, the chat page may already have navigated directly to the detail page (`miniProgramDirectNavigateHandled` is true on the event); the host should ignore such events
- The web-view message event may fire multiple times (e.g. replayed when the page returns to the foreground); apply a cooldown of about 1.5 seconds keyed by "message type + message uid"

### 7. Debug switch

If taps on a card seem to do nothing, append `bizMessageCallbackDebug=1` (or `bizCallbackDebug=1`) to the chat page URL, or set `BIZ_MESSAGE_CALLBACK_DEBUG` in the chat page localStorage. The chat page console will then print the full callback chain logs prefixed with `[biz-callback]`, which helps you determine whether the event was emitted and through which bridge.

## 9. Read Together with the Product/Order Integration Docs

If you have not passed product or order information yet, read these first:

- [Product Information Integration](../integration/goods_info.md)
- [Order Information Integration](../integration/order_info.md)

This page covers "how to listen for message clicks and navigate back to your business detail pages after the session opens"; the product/order integration docs cover "how to pass product and order data into the customer service system". The two usually work together.
