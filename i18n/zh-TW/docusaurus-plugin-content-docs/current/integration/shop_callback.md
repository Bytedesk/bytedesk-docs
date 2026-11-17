---
sidebar_label: 訪客端商品/訂單回呼
sidebar_position: 3
---

# 商品/訂單回呼

- Uniapp GitHub Demo: [bytedesk-uniapp](https://github.com/Bytedesk/bytedesk-uniapp)
- Uniapp Gitee Demo: [bytedesk-uniapp](https://gitee.com/270580156/bytedesk-uniapp)
- Android GitHub Demo: [bytedesk-android](https://github.com/Bytedesk/bytedesk-android)
- Android Gitee Demo: [bytedesk-android](https://gitee.com/270580156/bytedesk-android)
- iOS GitHub Demo: [bytedesk-ios](https://github.com/Bytedesk/bytedesk-swift)
- iOS Gitee Demo: [bytedesk-ios](https://gitee.com/270580156/bytedesk-swift)
- Flutter GitHub Demo: [bytedesk-flutter](https://github.com/Bytedesk/bytedesk-flutter)
- Flutter Gitee Demo: [bytedesk-flutter](https://gitee.com/270580156/bytedesk-flutter)

本文面向接入方開發者，介紹如何在 UniApp、微信小程式或 iframe 宿主頁面中，監聽訪客端聊天視窗中的訊息氣泡點擊事件，並在使用者點擊商品訊息或訂單訊息時，跳轉到對應的商品詳情頁或訂單詳情頁。

適用場景：

- 商品詳情頁點擊諮詢客服，聊天中回顯商品卡片，使用者再次點擊卡片時跳回商品詳情
- 訂單詳情頁點擊諮詢客服，聊天中回顯訂單卡片，使用者點擊卡片時跳轉訂單詳情
- 將 Bytedesk 聊天頁嵌入到 UniApp、微信小程式 web-view 或業務系統 iframe 中

## 工作流程

整條回呼鏈路分為三步：

1. 使用者在聊天視窗中點擊商品訊息或訂單訊息的氣泡卡片
2. 聊天頁向宿主環境傳送 `MESSAGE_BUBBLE_CLICK` 回呼通知，攜帶被點擊訊息的類型（GOODS / ORDER）、商品或訂單 uid、訊息內容、已解析的跳轉路徑等資訊
3. 宿主 App / 小程式 / 頁面收到通知後，根據回呼中的商品或訂單 uid 等資訊，自行開啟宿主自己的商品詳情頁或訂單詳情頁

也就是說，跳轉目標完全由宿主決定，聊天頁只負責「通知誰被點了」。下方截圖展示的即為該效果：

import goods_callback_click from '/img/callback/goods_callback_click.png';
import goods_callback_detail from '/img/callback/goods_callback_detail.png';

<img src={goods_callback_click} alt="商品訊息點擊" width="360" />
<img src={goods_callback_detail} alt="商品詳情頁面" width="360" />

上圖左側：使用者在聊天視窗中點擊商品卡片；右側：宿主 App / 小程式收到回呼通知後開啟的自有商品詳情頁。

import order_callback_click from '/img/callback/order_callback_click.png';
import order_callback_detail from '/img/callback/order_callback_detail.png';

<img src={order_callback_click} alt="訂單訊息點擊" width="360" />
<img src={order_callback_detail} alt="訂單詳情頁面" width="360" />

上圖左側：使用者點擊訂單卡片；右側：宿主收到回呼通知後開啟的自有訂單詳情頁。

## 能力說明

訪客端聊天頁會在使用者點擊任意訊息氣泡時向宿主環境傳送事件。

目前支援的宿主橋接方式：

- iframe：透過 window.parent.postMessage 傳送
- 微信小程式：透過 wx.miniProgram.postMessage 傳送；若聊天頁解析出了可用的詳情頁路徑，還會直接呼叫 wx.miniProgram.navigateTo 完成跳轉
- UniApp H5（web-view 內嵌 H5 聊天頁）：透過 uni.postMessage 傳送
- UniApp 原生 App（App-Plus web-view）：聊天頁會自動載入 uni-webview-js 執行階段，透過 window.uni.postMessage 或 UniAppJSBridge.postMessage 傳送

使用者點擊任意訊息氣泡時回呼都會發出；如果點擊的是商品訊息或訂單訊息，宿主就可以基於事件內容跳轉到對應詳情頁，其他訊息類型（如 TEXT、IMAGE）可直接忽略。

## 原始事件格式

訪客端發出的原始事件格式如下：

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

欄位說明：

- type：固定為 MESSAGE_BUBBLE_CLICK，表示這是「訊息氣泡點擊事件」
- clickedMessageType：被點擊訊息本身的業務類型，例如 GOODS、ORDER、TEXT
- content：訊息內容；商品訊息通常是商品物件，訂單訊息通常是訂單物件
- extra：訊息額外欄位
- navigateToPath：聊天頁根據訊息內容解析出的詳情頁跳轉地址，已自動把訊息 content 以 payload 參數附加在路徑上，宿主可直接使用，解析規則見下文
- miniProgramDirectNavigateHandled：僅微信小程式環境會出現；為 true 表示聊天頁內部已經直接跳轉過詳情頁，宿主應忽略該事件，避免重複開啟詳情頁
- uid：訊息 UID
- position：訊息位置，通常是 left 或 right
- status：訊息狀態

## 宿主側推薦使用的歸一化格式

在宿主頁面中，建議把原始事件統一整理成下面這種更容易消費的結構：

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

- event.type 對應 clickedMessageType，例如 GOODS、ORDER
- event.content 對應被點擊訊息的業務內容
- event.navigateToPath 透傳原始事件頂層的 navigateToPath，可直接用於跳轉

## 商品與訂單訊息內容結構

### 商品訊息 content 範例

```json
{
    "uid": "goods_001",
    "type": "GOODS",
    "title": "輕奢通勤雙肩包",
    "image": "https://example.com/goods.jpg",
    "description": "適合日常通勤和短途出差的多功能雙肩包。",
    "price": 399,
    "url": "https://example.com/goods/001",
    "tagList": ["新品", "包郵"],
    "quantity": 1,
    "shopUid": "shop_001",
    "navigateToPath": "/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001"
}
```

### 訂單訊息 content 範例

```json
{
    "uid": "order_001",
    "type": "ORDER",
    "visitorUid": "visitor_001",
    "shopUid": "shop_001",
    "time": "2026-03-11 10:30:00",
    "status": "paid",
    "statusText": "待發貨",
    "navigateToPath": "/pages/order/detail/index?type=order&orderUid=order_001&shopUid=shop_001",
    "goods": {
        "uid": "goods_001",
        "title": "輕奢通勤雙肩包",
        "image": "https://example.com/goods.jpg",
        "price": 399,
        "quantity": 1,
        "navigateToPath": "/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001"
    },
    "totalAmount": 399,
    "shippingAddress": {
        "name": "張三",
        "phone": "13800000000",
        "address": "上海市浦東新區世紀大道 100 號"
    },
    "paymentMethod": "支付寶"
}
```

說明：

- 如果前端在 `goodsInfo` / `orderInfo` 中傳入了 `navigateToPath`，該欄位會保留在訊息 `content` 中
- 微信小程式環境下，訪客端點擊商品或訂單卡片時，會優先使用 `navigateToPath` 進行跳轉
- 建議在 `navigateToPath` 中同時攜帶 `type` 和業務主鍵，例如 `goodsUid`、`orderUid`、`shopUid`

## navigateToPath 解析規則

聊天頁在發出回呼前，會按以下優先級解析詳情頁跳轉路徑，並放入事件頂層的 `navigateToPath` 欄位：

1. 優先使用訊息 `content` 中的 `navigateToPath`（相容歷史拼法 `naviateToPath`）
1. 若未傳，按訊息類型回退到前端內建預設路由：GOODS 跳 `/pages/goods/detail/index`，ORDER 跳 `/pages/order/detail/index`
1. 其他訊息類型不解析，`navigateToPath` 為 null

解析出路徑後，聊天頁還會自動把訊息 `content` 以 `payload` 參數附加到 URL 上（路徑中已有 `payload` 參數時會被覆寫），形式如下（示意，實際 `payload` 會做 URL 編碼）：

```text
/pages/goods/detail/index?payload={"uid":"goods_001","type":"GOODS","title":"輕奢通勤雙肩包"}
```

因此宿主側有兩種做法：

- 簡單做法：直接使用事件頂層的 `navigateToPath` 跳轉，詳情頁從 `payload` 參數中解析商品或訂單資料
- 自訂做法：忽略 `navigateToPath`，根據 `content.uid` 等欄位自行串接宿主自己的路由

## 一、iframe 整合方式

如果您的業務系統是普通 Web 頁面，最簡單的方式是把聊天頁放到 iframe 中，然後監聽 postMessage。

### 1. 建構聊天連結

```javascript
const baseUrl = 'https://cdn.weiyuai.cn';

const goodsInfo = {
    uid: 'goods_001',
    type: 'GOODS',
    title: '輕奢通勤雙肩包',
    image: 'https://example.com/goods.jpg',
    description: '適合日常通勤和短途出差的多功能雙肩包。',
    price: 399,
    url: 'https://example.com/goods/001',
    tagList: ['新品', '包郵'],
    quantity: 1,
    shopUid: 'shop_001',
    navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
};

const chatUrl = `${baseUrl}/chat?org=df_org_uid&t=1&sid=df_wg_uid&lang=zh-tw&navbar=0&visitorUid=visitor_001&nickname=${encodeURIComponent('訪客小明')}&goodsInfo=${encodeURIComponent(JSON.stringify(goodsInfo))}`;
```

### 2. 嵌入 iframe

```html
<iframe
  id="bytedesk-chat"
  src="https://cdn.weiyuai.cn/chat?org=df_org_uid&t=1&sid=df_wg_uid&lang=zh-tw&navbar=0"
  style="width: 100%; height: 700px; border: 0;"
></iframe>
```

### 3. 監聽訊息點擊事件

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
            console.log('商品卡片自訂跳轉路徑:', content.navigateToPath);
        }
        window.location.href = `/goods/detail?id=${encodeURIComponent(content.uid)}`;
        return;
    }

    if (messageType === 'ORDER' && content?.uid) {
        if (content.navigateToPath) {
            console.log('訂單卡片自訂跳轉路徑:', content.navigateToPath);
        }
        window.location.href = `/order/detail?id=${encodeURIComponent(content.uid)}`;
    }
});
```

## 二、Web SDK 整合方式（bytedesk-web）

如果宿主是 React / Vue / Svelte / 原生 JS 等 Web 應用，可以直接使用 npm 套件 `bytedesk-web`，透過 `onMessageBubbleClick` 設定項接收歸一化後的事件，無需自行監聽 postMessage。

React 範例：

```tsx
import { BytedeskReact } from 'bytedesk-web/react';

<BytedeskReact
  chatConfig={{ org: 'df_org_uid', t: '1', sid: 'df_wg_uid' }}
  onMessageBubbleClick={(event) => {
    const messageType = String(event.type || '').toUpperCase();

    if (messageType === 'GOODS' && event.content?.uid) {
      // 根據商品 uid 開啟宿主自己的商品詳情頁
      return;
    }

    if (messageType === 'ORDER' && event.content?.uid) {
      // 根據訂單 uid 開啟宿主自己的訂單詳情頁
    }
  }}
/>
```

原生 JS（script 標籤）範例：

```html
<script src="https://cdn.weiyuai.cn/embed/bytedesk-web.js"></script>
<script>
  new BytedeskWeb({
    chatConfig: { org: 'df_org_uid', t: '1', sid: 'df_wg_uid' },
    onMessageBubbleClick: function (event) {
      var messageType = String(event.type || '').toUpperCase();
      if (messageType === 'GOODS') {
        // 開啟宿主自己的商品詳情頁
      }
      if (messageType === 'ORDER') {
        // 開啟宿主自己的訂單詳情頁
      }
    }
  }).init();
</script>
```

回呼參數即上文的 `MessageBubbleClickEvent`：`event.type` 為訊息類型，`event.content` 為商品或訂單物件，`event.navigateToPath` 為已附加好 `payload` 參數的跳轉地址。

詳見 [bytedesk-web SDK 文件](https://www.npmjs.com/package/bytedesk-web)。

## 三、UniApp 整合方式

UniApp 的推薦方式是：

- 首頁負責生成 chatUrl
- 點擊「開啟客服會話」後跳到單獨的客服頁
- 客服頁使用 web-view 開啟 chatUrl
- 在客服頁監聽訊息點擊事件，收到 GOODS 或 ORDER 後跳轉業務詳情頁

H5 與原生 App（App-Plus）都支援：

- H5 環境下，聊天頁透過 uni.postMessage 傳送事件，宿主 H5 頁面也可以直接監聽 window 的 message 事件
- 原生 App 環境下，聊天頁透過 UserAgent（Html5Plus / uni-app）或 chatUrl 上的 `uniAppHost=1` 參數識別環境，自動載入 uni-webview-js 執行階段並透過 `window.uni.postMessage` / `UniAppJSBridge.postMessage` 傳送事件（官方 Demo 會自動在 chatUrl 上附加 `uniAppHost=1`）

### 1. 首頁生成 chatUrl

```javascript
const baseHtmlUrl = 'https://cdn.weiyuai.cn';
const params = new URLSearchParams();
params.append('org', 'df_org_uid');
params.append('t', '1');
params.append('sid', 'df_wg_uid');
params.append('lang', 'zh-tw');
params.append('navbar', '0');
params.append('visitorUid', 'visitor_001');
params.append('nickname', '訪客小明');

params.append('goodsInfo', JSON.stringify({
    uid: 'goods_001',
    type: 'GOODS',
    title: '輕奢通勤雙肩包',
    image: 'https://example.com/goods.jpg',
    price: 399,
    quantity: 1,
    shopUid: 'shop_001',
    navigateToPath: '/pages/goods/detail/index?type=goods&goodsUid=goods_001&shopUid=shop_001'
}));

const chatUrl = `${baseHtmlUrl}/chat?${params.toString()}`;
```

### 2. 將 chatUrl 傳給客服頁

```javascript
uni.setStorageSync('visitor_uniapp_chat_page_url', chatUrl);
uni.setStorageSync('visitor_uniapp_chat_page_title', '商品客服會話');
uni.navigateTo({
    url: '/pages/chat/index'
});
```

### 3. 客服頁使用 web-view 開啟聊天頁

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

### 4. 監聽並歸一化訊息點擊事件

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

// 簡單的防重複跳轉：同一訊息（type + uid）1.5 秒內只跳一次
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

    // 聊天頁（微信小程式環境）已經直接跳轉過詳情頁時，宿主忽略，避免重複開啟
    if (normalized.miniProgramDirectNavigateHandled) {
        return;
    }

    if (!shouldNavigate(normalized)) {
        return;
    }

    const messageType = String(normalized.type || '').toUpperCase();
    // 優先使用事件頂層的 navigateToPath（已附加 payload 參數），其次訊息內容裡的自訂路徑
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

說明：

- 推薦優先使用事件頂層的 `normalized.navigateToPath`（聊天頁已自動附加好 `payload` 參數），其次使用 `normalized.content.navigateToPath`
- 事件頂層的 `navigateToPath` 已攜帶 `payload` 參數時，無需再手動附加；只有走 fallback 路徑時才需要自行拼接 `payload`
- `miniProgramDirectNavigateHandled` 為 true 的事件要忽略，防止詳情頁被重複開啟

### 5. 商品頁與訂單頁解析 payload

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

訂單詳情頁處理方式相同，只是把 goods 替換為 order。

## 四、微信小程式整合方式

微信小程式的思路與 UniApp 類似，也是用 web-view 開啟聊天頁，然後在宿主頁面透過 message 事件接收。

### 1. 頁面結構

```xml
<web-view src="{{chatUrl}}" bindmessage="handleMessage"></web-view>
```

### 2. 頁面邏輯

```javascript
Page({
    data: {
        chatUrl: ''
    },

    onLoad() {
        const goodsInfo = {
            uid: 'goods_001',
            type: 'GOODS',
            title: '輕奢通勤雙肩包',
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
        params.append('lang', 'zh-tw');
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

        // 聊天頁已經直接跳轉過詳情頁時，宿主忽略，避免重複開啟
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

說明：

- 微信小程式側同樣建議複用上文 UniApp 中的 normalizeBubbleClickEvent 與 parseMaybeJson 方法
- 聊天頁內部會呼叫 wx.miniProgram.postMessage 把點擊事件發給宿主小程式頁面
- 如果聊天頁解析出了可用的詳情頁路徑，聊天頁內部會直接呼叫 wx.miniProgram.navigateTo 跳轉，並在事件中帶上 `miniProgramDirectNavigateHandled: true`；宿主側收到這種事件時應忽略，避免詳情頁被重複開啟
- 宿主側自行處理點擊事件時，建議保持同樣的優先級：先 `navigateToPath`，再按訊息類型回退預設路徑

## 五、按訊息類型跳轉

宿主側最核心的邏輯，就是根據訊息類型決定跳轉目標：

```javascript
function routeByMessageType(event) {
    const messageType = String(event.type || '').toUpperCase();

    if (messageType === 'GOODS') {
        return openGoodsDetail(event.content);
    }

    if (messageType === 'ORDER') {
        return openOrderDetail(event.content);
    }

    console.log('目前未配置跳轉的訊息類型:', messageType, event);
}
```

建議：

- GOODS 跳轉商品詳情頁
- ORDER 跳轉訂單詳情頁
- 其他訊息類型如 TEXT、IMAGE、FAQ 可先忽略或做埋點統計

## 六、自訂 navigateToPath 的推薦約定

建議業務系統在傳入 `goodsInfo` / `orderInfo` 時統一攜帶 `navigateToPath`，並遵循以下約定：

- 商品卡片：`/pages/goods/detail/index?type=goods&goodsUid=xxx&shopUid=xxx`
- 訂單卡片：`/pages/order/detail/index?type=order&orderUid=xxx&shopUid=xxx`
- 若訂單卡片中內嵌了商品摘要，建議 `goods.navigateToPath` 也一併傳入

優先級說明（與聊天頁實際解析邏輯一致）：

1. 先使用訊息內容中的 `navigateToPath`
1. 若未傳，按訊息類型回退到前端內建預設路由：GOODS 跳 `/pages/goods/detail/index`，ORDER 跳 `/pages/order/detail/index`
1. 宿主側收到事件後，優先使用事件頂層的 `navigateToPath`（已附加 payload 參數），也可以忽略它、根據 `content.uid` 自行路由

## 七、完整接入流程建議

### 商品諮詢鏈路

1. 業務頁建構 goodsInfo 並組裝 chatUrl
2. 宿主開啟客服聊天頁
3. 使用者在聊天頁看到商品卡片
4. 使用者點擊商品卡片
5. 宿主收到 MESSAGE_BUBBLE_CLICK 事件
6. 識別 clickedMessageType 或歸一化後的 event.type 為 GOODS
7. 跳轉到業務系統商品詳情頁

### 訂單諮詢鏈路

1. 業務頁建構 orderInfo 並組裝 chatUrl
2. 宿主開啟客服聊天頁
3. 使用者在聊天頁看到訂單卡片
4. 使用者點擊訂單卡片
5. 宿主收到 MESSAGE_BUBBLE_CLICK 事件
6. 識別 clickedMessageType 或歸一化後的 event.type 為 ORDER
7. 跳轉到業務系統訂單詳情頁

## 八、注意事項

### 1. goodsInfo 與 orderInfo 需要編碼

如果您是手動拼接 URL 字串，而不是使用 URLSearchParams，務必對 JSON 字串執行 encodeURIComponent，否則容易因為中文、空格或特殊字元導致參數解析失敗。

### 2. content 和 extra 可能是字串，也可能已經是物件

宿主接收到事件後，不要直接假設 content 一定是物件，建議先走 parseMaybeJson。

### 3. 只把必要欄位放進 URL

H5 連結長度有限，建議只傳：

- 商品主鍵
- 商品標題
- 商品圖片
- 價格
- 數量
- 店鋪主鍵

訂單資訊同理，優先保留訂單主鍵、訂單狀態、商品摘要和收貨資訊。

如果使用了 `navigateToPath`，也建議僅保留跳轉所需最小欄位，避免 URL 過長。

### 4. 建議預設攜帶 navbar=0

在嵌入式場景裡，通常由宿主應用自己提供頂部導航，因此建議預設附加：

```text
navbar=0
```

### 5. 不同宿主的監聽入口不同

- iframe：window.addEventListener('message', ...)
- Web SDK（bytedesk-web）：onMessageBubbleClick 設定項
- UniApp H5：web-view 的 @message（也可直接監聽 window message）
- UniApp 原生 App：web-view 的 @message（聊天頁透過 uni 原生橋接傳送）
- 微信小程式：web-view 的 bindmessage

### 6. 防止詳情頁被重複開啟

- 微信小程式環境下，聊天頁可能已經直接跳轉過詳情頁（事件中 `miniProgramDirectNavigateHandled` 為 true），宿主應忽略該事件
- web-view 的 message 事件可能被觸發多次（如頁面切回前台時重放），建議按「訊息類型 + 訊息 uid」做 1.5 秒左右的冷卻去重

### 7. 除錯開關

如果遇到「點擊卡片沒反應」的問題，可以在聊天頁 URL 上附加 `bizMessageCallbackDebug=1`（或 `bizCallbackDebug=1`），或在聊天頁 localStorage 中設定 `BIZ_MESSAGE_CALLBACK_DEBUG`，聊天頁控制台會輸出 `[biz-callback]` 前綴的完整回呼鏈路日誌，方便定位事件是否發出、走了哪條橋接通道。

## 九、與商品/訂單對接文件配合閱讀

如果您還沒有完成商品資訊或訂單資訊傳參，請先閱讀：

- [訪客端商品資訊對接](../integration/goods_info.md)
- [訪客端訂單資訊對接](../integration/order_info.md)

本頁解決的是「開啟會話之後，如何監聽訊息點擊並跳轉回業務詳情頁」；而商品/訂單對接文件解決的是「如何把商品和訂單資料傳進客服系統」。兩部分通常需要配合使用。
