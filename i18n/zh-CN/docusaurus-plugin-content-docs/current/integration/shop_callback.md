---
sidebar_label: 访客端商品/订单回调
sidebar_position: 6
---

<!-- markdownlint-disable MD060 MD033 -->

# 商品/订单回调

- Uniapp GitHub Demo: [bytedesk-uniapp](https://github.com/Bytedesk/bytedesk-uniapp)
- Uniapp Gitee Demo: [bytedesk-uniapp](https://gitee.com/270580156/bytedesk-uniapp)
- Android GitHub Demo: [bytedesk-android](https://github.com/Bytedesk/bytedesk-android)
- Android Gitee Demo: [bytedesk-android](https://gitee.com/270580156/bytedesk-android)
- iOS GitHub Demo: [bytedesk-ios](https://github.com/Bytedesk/bytedesk-swift)
- iOS Gitee Demo: [bytedesk-ios](https://gitee.com/270580156/bytedesk-swift)
- Flutter GitHub Demo: [bytedesk-flutter](https://github.com/Bytedesk/bytedesk-flutter)
- Flutter Gitee Demo: [bytedesk-flutter](https://gitee.com/270580156/bytedesk-flutter)

本文面向接入方开发者，介绍如何在 UniApp、微信小程序或 iframe 宿主页面中，监听访客端聊天窗口中的消息气泡点击事件，并在用户点击商品消息或订单消息时跳转到对应的商品详情页或订单详情页。

适用场景：

- 商品详情页点击咨询客服，聊天中回显商品卡片，用户再次点击卡片时跳回商品详情
- 订单详情页点击咨询客服，聊天中回显订单卡片，用户点击卡片时跳转订单详情
- 将 Bytedesk 聊天页嵌入到 UniApp、微信小程序 web-view 或业务系统 iframe 中

## 工作流程

整条回调链路分为三步：

1. 用户在聊天窗口中点击商品消息或订单消息的气泡卡片
2. 聊天页向宿主环境发送 `MESSAGE_BUBBLE_CLICK` 回调通知，携带被点击消息的类型（GOODS / ORDER）、商品或订单 uid、消息内容、已解析的跳转路径等信息
3. 宿主 App / 小程序 / 页面收到通知后，根据回调中的商品或订单 uid 等信息，自行打开宿主自己的商品详情页或订单详情页

也就是说，跳转目标完全由宿主决定，聊天页只负责“通知谁被点了”。下面截图展示的即为该效果：

import goods_callback_click from '/img/callback/goods_callback_click.png';
import goods_callback_detail from '/img/callback/goods_callback_detail.png';

<img src={goods_callback_click} alt="商品消息点击" width="360" />
<img src={goods_callback_detail} alt="商品详情页面" width="360" />

上图左侧：用户在聊天窗口中点击商品卡片；右侧：宿主 App / 小程序收到回调通知后打开的自有商品详情页。

import order_callback_click from '/img/callback/order_callback_click.png';
import order_callback_detail from '/img/callback/order_callback_detail.png';

<img src={order_callback_click} alt="订单消息点击" width="360" />
<img src={order_callback_detail} alt="订单详情页面" width="360" />

上图左侧：用户点击订单卡片；右侧：宿主收到回调通知后打开的自有订单详情页。

## 能力说明

访客端聊天页会在用户点击任意消息气泡时向宿主环境发送事件。

当前支持的宿主桥接方式：

- iframe：通过 window.parent.postMessage 发送
- 微信小程序：通过 wx.miniProgram.postMessage 发送；若聊天页解析出了可用的详情页路径，还会直接调用 wx.miniProgram.navigateTo 完成跳转
- UniApp H5（web-view 内嵌 H5 聊天页）：通过 uni.postMessage 发送
- UniApp 原生 App（App-Plus web-view）：聊天页会自动加载 uni-webview-js 运行时，通过 window.uni.postMessage 或 UniAppJSBridge.postMessage 发送

用户点击任意消息气泡时回调都会发出；如果点击的是商品消息或订单消息，宿主就可以基于事件内容跳转到对应详情页，其他消息类型（如 TEXT、IMAGE）可直接忽略。

## 原始事件格式

访客端发出的原始事件格式如下：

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

字段说明：

- type：固定为 MESSAGE_BUBBLE_CLICK，表示这是“消息气泡点击事件”
- clickedMessageType：被点击消息本身的业务类型，例如 GOODS、ORDER、TEXT
- content：消息内容；商品消息通常是商品对象，订单消息通常是订单对象
- extra：消息额外字段
- navigateToPath：聊天页根据消息内容解析出的详情页跳转地址，已自动把消息 content 以 payload 参数拼接在路径上，宿主可直接使用，解析规则见下文
- miniProgramDirectNavigateHandled：仅微信小程序环境会出现；为 true 表示聊天页内部已经直接跳转过详情页，宿主应忽略该事件，避免重复打开详情页
- uid：消息 UID
- position：消息位置，通常是 left 或 right
- status：消息状态

## 宿主侧推荐使用的归一化格式

在宿主页面中，建议把原始事件统一整理成下面这种更容易消费的结构：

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

其中：

- event.type 对应 clickedMessageType，例如 GOODS、ORDER
- event.content 对应被点击消息的业务内容
- event.navigateToPath 透传原始事件顶层的 navigateToPath，可直接用于跳转

## 商品与订单消息内容结构

### 商品消息 content 示例

```json
{
    "uid": "goods_001",
    "type": "GOODS",
    "title": "轻奢通勤双肩包",
    "image": "https://example.com/goods.jpg",
    "description": "适合日常通勤和短途出差的多功能双肩包。",
    "price": 399,
    "url": "https://example.com/goods/001",
    "tagList": ["新品", "包邮"],
    "quantity": 1,
    "shopUid": "shop_001",
    "navigateToPath": "/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001"
}
```

### 订单消息 content 示例

```json
{
    "uid": "order_001",
    "type": "ORDER",
    "visitorUid": "visitor_001",
    "shopUid": "shop_001",
    "time": "2026-03-11 10:30:00",
    "status": "paid",
    "statusText": "待发货",
    "navigateToPath": "/pages/order/detail/index?type=order&orderUid=order_001&shopUid=shop_001",
    "goods": {
        "uid": "goods_001",
        "title": "轻奢通勤双肩包",
        "image": "https://example.com/goods.jpg",
        "price": 399,
        "quantity": 1,
        "navigateToPath": "/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001"
    },
    "totalAmount": 399,
    "shippingAddress": {
        "name": "张三",
        "phone": "13800000000",
        "address": "上海市浦东新区世纪大道 100 号"
    },
    "paymentMethod": "支付宝"
}
```

说明：

- 如果前端在 `goodsInfo` / `orderInfo` 中传入了 `navigateToPath`，该字段会保留在消息 `content` 中
- 微信小程序环境下，访客端点击商品或订单卡片时，会优先使用 `navigateToPath` 进行跳转
- 建议在 `navigateToPath` 中同时携带 `type` 和业务主键，例如 `goodsUid`、`orderUid`、`shopUid`

## navigateToPath 解析规则

聊天页在发出回调前，会按以下优先级解析详情页跳转路径，并放入事件顶层的 `navigateToPath` 字段：

1. 优先使用消息 `content` 中的 `navigateToPath`（兼容历史拼写 `naviateToPath`）
1. 若未传，按消息类型回退到前端内置默认路由：GOODS 跳 `/pages/goods/detail/index`，ORDER 跳 `/pages/order/detail/index`
1. 其他消息类型不解析，`navigateToPath` 为 null

解析出路径后，聊天页还会自动把消息 `content` 以 `payload` 参数追加到 URL 上（路径中已有 `payload` 参数时会被覆盖），形式如下（示意，实际 `payload` 会做 URL 编码）：

```text
/pages/goods/detail/index?payload={"uid":"goods_001","type":"GOODS","title":"轻奢通勤双肩包"}
```

因此宿主侧有两种做法：

- 简单做法：直接使用事件顶层的 `navigateToPath` 跳转，详情页从 `payload` 参数中解析商品或订单数据
- 自定义做法：忽略 `navigateToPath`，根据 `content.uid` 等字段自行拼接宿主自己的路由

## 一、iframe 集成方式

如果你的业务系统是普通 Web 页面，最简单的方式是把聊天页放到 iframe 中，然后监听 postMessage。

### 1. 构造聊天链接

```javascript
const baseUrl = 'https://cdn.weiyuai.cn';

const goodsInfo = {
    uid: 'goods_001',
    type: 'GOODS',
    title: '轻奢通勤双肩包',
    image: 'https://example.com/goods.jpg',
    description: '适合日常通勤和短途出差的多功能双肩包。',
    price: 399,
    url: 'https://example.com/goods/001',
    tagList: ['新品', '包邮'],
    quantity: 1,
    shopUid: 'shop_001',
    navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
};

const chatUrl = `${baseUrl}/chat?org=df_org_uid&t=1&sid=df_wg_uid&lang=zh-cn&navbar=0&visitorUid=visitor_001&nickname=${encodeURIComponent('访客小明')}&goodsInfo=${encodeURIComponent(JSON.stringify(goodsInfo))}`;
```

### 2. 嵌入 iframe

```html
<iframe
  id="bytedesk-chat"
  src="https://cdn.weiyuai.cn/chat?org=df_org_uid&t=1&sid=df_wg_uid&lang=zh-cn&navbar=0"
  style="width: 100%; height: 700px; border: 0;"
></iframe>
```

### 3. 监听消息点击事件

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
            console.log('商品卡片自定义跳转路径:', content.navigateToPath);
        }
        window.location.href = `/goods/detail?id=${encodeURIComponent(content.uid)}`;
        return;
    }

    if (messageType === 'ORDER' && content?.uid) {
        if (content.navigateToPath) {
            console.log('订单卡片自定义跳转路径:', content.navigateToPath);
        }
        window.location.href = `/order/detail?id=${encodeURIComponent(content.uid)}`;
    }
});
```

## 二、Web SDK 集成方式（bytedesk-web）

如果宿主是 React / Vue / Svelte / 原生 JS 等 Web 应用，可以直接使用 npm 包 `bytedesk-web`，通过 `onMessageBubbleClick` 配置项接收归一化后的事件，无需自己监听 postMessage。

React 示例：

```tsx
import { BytedeskReact } from 'bytedesk-web/react';

<BytedeskReact
  chatConfig={{ org: 'df_org_uid', t: '1', sid: 'df_wg_uid' }}
  onMessageBubbleClick={(event) => {
    const messageType = String(event.type || '').toUpperCase();

    if (messageType === 'GOODS' && event.content?.uid) {
      // 根据商品 uid 打开宿主自己的商品详情页
      return;
    }

    if (messageType === 'ORDER' && event.content?.uid) {
      // 根据订单 uid 打开宿主自己的订单详情页
    }
  }}
/>
```

原生 JS（script 标签）示例：

```html
<script src="https://cdn.weiyuai.cn/embed/bytedesk-web.js"></script>
<script>
  new BytedeskWeb({
    chatConfig: { org: 'df_org_uid', t: '1', sid: 'df_wg_uid' },
    onMessageBubbleClick: function (event) {
      var messageType = String(event.type || '').toUpperCase();
      if (messageType === 'GOODS') {
        // 打开宿主自己的商品详情页
      }
      if (messageType === 'ORDER') {
        // 打开宿主自己的订单详情页
      }
    }
  }).init();
</script>
```

回调参数即上文的 `MessageBubbleClickEvent`：`event.type` 为消息类型，`event.content` 为商品或订单对象，`event.navigateToPath` 为已拼接好 `payload` 参数的跳转地址。

详见 [bytedesk-web SDK 文档](https://www.npmjs.com/package/bytedesk-web)。

## 三、UniApp 集成方式

UniApp 的推荐方式是：

- 首页负责生成 chatUrl
- 点击“打开客服会话”后跳到单独的客服页
- 客服页使用 web-view 打开 chatUrl
- 在客服页监听消息点击事件，收到 GOODS 或 ORDER 后跳转业务详情页

H5 与原生 App（App-Plus）都支持：

- H5 环境下，聊天页通过 uni.postMessage 发送事件，宿主 H5 页面也可以直接监听 window 的 message 事件
- 原生 App 环境下，聊天页通过 UserAgent（Html5Plus / uni-app）或 chatUrl 上的 `uniAppHost=1` 参数识别环境，自动加载 uni-webview-js 运行时并通过 `window.uni.postMessage` / `UniAppJSBridge.postMessage` 发送事件（官方 Demo 会自动在 chatUrl 上追加 `uniAppHost=1`）

### 1. 首页生成 chatUrl

```javascript
const baseHtmlUrl = 'https://cdn.weiyuai.cn';
const params = new URLSearchParams();
params.append('org', 'df_org_uid');
params.append('t', '1');
params.append('sid', 'df_wg_uid');
params.append('lang', 'zh-cn');
params.append('navbar', '0');
params.append('visitorUid', 'visitor_001');
params.append('nickname', '访客小明');

params.append('goodsInfo', JSON.stringify({
    uid: 'goods_001',
    type: 'GOODS',
    title: '轻奢通勤双肩包',
    image: 'https://example.com/goods.jpg',
    price: 399,
    quantity: 1,
    shopUid: 'shop_001',
    navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
}));

const chatUrl = `${baseHtmlUrl}/chat?${params.toString()}`;
```

### 2. 将 chatUrl 传给客服页

```javascript
uni.setStorageSync('visitor_uniapp_chat_page_url', chatUrl);
uni.setStorageSync('visitor_uniapp_chat_page_title', '商品客服会话');
uni.navigateTo({
    url: '/pages/chat/index'
});
```

### 3. 客服页使用 web-view 打开聊天页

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

### 4. 监听并归一化消息点击事件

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

// 简单的防重复跳转：同一消息（type + uid）1.5 秒内只跳一次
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

    // 聊天页（微信小程序环境）已经直接跳转过详情页时，宿主忽略，避免重复打开
    if (normalized.miniProgramDirectNavigateHandled) {
        return;
    }

    if (!shouldNavigate(normalized)) {
        return;
    }

    const messageType = String(normalized.type || '').toUpperCase();
    // 优先使用事件顶层的 navigateToPath（已拼接 payload 参数），其次消息内容里的自定义路径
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

说明：

- 推荐优先使用事件顶层的 `normalized.navigateToPath`（聊天页已自动拼接好 `payload` 参数），其次使用 `normalized.content.navigateToPath`
- 事件顶层的 `navigateToPath` 已携带 `payload` 参数时，无需再手动追加；只有走 fallback 路径时才需要自行拼接 `payload`
- `miniProgramDirectNavigateHandled` 为 true 的事件要忽略，防止详情页被重复打开

### 5. 商品页与订单页解析 payload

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

订单详情页处理方式相同，只是把 goods 替换为 order。

## 四、微信小程序集成方式

微信小程序的思路与 UniApp 类似，也是用 web-view 打开聊天页，然后在宿主页面通过 message 事件接收。

### 1. 页面结构

```xml
<web-view src="{{chatUrl}}" bindmessage="handleMessage"></web-view>
```

### 2. 页面逻辑

```javascript
Page({
    data: {
        chatUrl: ''
    },

    onLoad() {
        const goodsInfo = {
            uid: 'goods_001',
            type: 'GOODS',
            title: '轻奢通勤双肩包',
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
        params.append('lang', 'zh-cn');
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

        // 聊天页已经直接跳转过详情页时，宿主忽略，避免重复打开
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

说明：

- 微信小程序侧同样建议复用上文 UniApp 中的 normalizeBubbleClickEvent 与 parseMaybeJson 方法
- 聊天页内部会调用 wx.miniProgram.postMessage 把点击事件发给宿主小程序页面
- 如果聊天页解析出了可用的详情页路径，聊天页内部会直接调用 wx.miniProgram.navigateTo 跳转，并在事件中带上 `miniProgramDirectNavigateHandled: true`；宿主侧收到这种事件时应忽略，避免详情页被重复打开
- 宿主侧自行处理点击事件时，建议保持同样的优先级：先 `navigateToPath`，再按消息类型回退默认路径

## 五、按消息类型跳转

宿主侧最核心的逻辑，就是根据消息类型决定跳转目标：

```javascript
function routeByMessageType(event) {
    const messageType = String(event.type || '').toUpperCase();

    if (messageType === 'GOODS') {
        return openGoodsDetail(event.content);
    }

    if (messageType === 'ORDER') {
        return openOrderDetail(event.content);
    }

    console.log('当前消息类型未配置跳转:', messageType, event);
}
```

建议：

- GOODS 跳转商品详情页
- ORDER 跳转订单详情页
- 其他消息类型如 TEXT、IMAGE、FAQ 可先忽略或做埋点统计

## 六、自定义 navigateToPath 的推荐约定

建议业务系统在传入 `goodsInfo` / `orderInfo` 时统一携带 `navigateToPath`，并遵循以下约定：

- 商品卡片：`/pages/goods/detail/index?type=goods&goodsUid=xxx&shopUid=xxx`
- 订单卡片：`/pages/order/detail/index?type=order&orderUid=xxx&shopUid=xxx`
- 若订单卡片中内嵌了商品摘要，建议 `goods.navigateToPath` 也一并传入

优先级说明（与聊天页实际解析逻辑一致）：

1. 先使用消息内容中的 `navigateToPath`
1. 若未传，按消息类型回退到前端内置默认路由：GOODS 跳 `/pages/goods/detail/index`，ORDER 跳 `/pages/order/detail/index`
1. 宿主侧收到事件后，优先使用事件顶层的 `navigateToPath`（已拼接 payload 参数），也可以忽略它、根据 `content.uid` 自行路由

## 七、完整接入流程建议

### 商品咨询链路

1. 业务页构造 goodsInfo 并拼接 chatUrl
2. 宿主打开客服聊天页
3. 用户在聊天页看到商品卡片
4. 用户点击商品卡片
5. 宿主收到 MESSAGE_BUBBLE_CLICK 事件
6. 识别 clickedMessageType 或归一化后的 event.type 为 GOODS
7. 跳转到业务系统商品详情页

### 订单咨询链路

1. 业务页构造 orderInfo 并拼接 chatUrl
2. 宿主打开客服聊天页
3. 用户在聊天页看到订单卡片
4. 用户点击订单卡片
5. 宿主收到 MESSAGE_BUBBLE_CLICK 事件
6. 识别 clickedMessageType 或归一化后的 event.type 为 ORDER
7. 跳转到业务系统订单详情页

## 八、注意事项

### 1. goodsInfo 与 orderInfo 需要编码

如果你是手动拼接 URL 字符串，而不是使用 URLSearchParams，务必对 JSON 字符串执行 encodeURIComponent，否则容易因为中文、空格或特殊字符导致参数解析失败。

### 2. content 和 extra 可能是字符串，也可能已经是对象

宿主接收到事件后，不要直接假设 content 一定是对象，建议先走 parseMaybeJson。

### 3. 只把必要字段放进 URL

H5 链接长度有限，建议只传：

- 商品主键
- 商品标题
- 商品图片
- 价格
- 数量
- 店铺主键

订单信息同理，优先保留订单主键、订单状态、商品摘要和收货信息。

如果使用了 `navigateToPath`，也建议仅保留跳转所需最小字段，避免 URL 过长。

### 4. 建议默认携带 navbar=0

在嵌入式场景里，通常由宿主应用自己提供顶部导航，因此建议默认追加：

```text
navbar=0
```

### 5. 不同宿主的监听入口不同

- iframe：window.addEventListener('message', ...)
- Web SDK（bytedesk-web）：onMessageBubbleClick 配置项
- UniApp H5：web-view 的 @message（也可直接监听 window message）
- UniApp 原生 App：web-view 的 @message（聊天页通过 uni 原生桥接发送）
- 微信小程序：web-view 的 bindmessage

### 6. 防止详情页被重复打开

- 微信小程序环境下，聊天页可能已经直接跳转过详情页（事件中 `miniProgramDirectNavigateHandled` 为 true），宿主应忽略该事件
- web-view 的 message 事件可能被触发多次（如页面切回前台时重放），建议按「消息类型 + 消息 uid」做 1.5 秒左右的冷却去重

### 7. 调试开关

如果遇到“点击卡片没反应”的问题，可以在聊天页 URL 上追加 `bizMessageCallbackDebug=1`（或 `bizCallbackDebug=1`），或在聊天页 localStorage 中设置 `BIZ_MESSAGE_CALLBACK_DEBUG`，聊天页控制台会输出 `[biz-callback]` 前缀的完整回调链路日志，方便定位事件是否发出、走了哪条桥接通道。

## 九、与商品/订单对接文档配合阅读

如果你还没有完成商品信息或订单信息传参，请先阅读：

- [访客端商品信息对接](../integration/goods_info.md)
- [访客端订单信息对接](../integration/order_info.md)

本页解决的是“打开会话之后，如何监听消息点击并跳转回业务详情页”；而商品/订单对接文档解决的是“如何把商品和订单数据传进客服系统”。两部分通常需要配合使用。
