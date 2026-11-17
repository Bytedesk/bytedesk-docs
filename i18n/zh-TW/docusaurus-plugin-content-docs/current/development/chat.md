---
sidebar_label: 訪客端
sidebar_position: 1
---

# 訪客端開發文檔

## 簡介

微語訪客端用於幫助開發者快速在自己的應用中整合線上客服功能，支援Web、iOS、Android、微信小程序等多平台接入。

- 訪客端線上演示：[https://www.weiyuai.cn/reactdemo/](https://www.weiyuai.cn/reactdemo/)

## 訪客端聊天介面

訪客端聊天介面（ChatBox）是使用者與客服互動的核心元件，它提供了豐富的功能以確保良好的溝通體驗。

### 主要功能

1. **訊息展示**
   - 支援多種訊息類型：文字、圖片、檔案、視訊、商品資訊等
   - 訊息氣泡顯示發送狀態：發送中、發送成功、發送失敗等
   - 訊息時間戳顯示
   - 支援富文字內容渲染

2. **訊息輸入**
   - 文字輸入與發送
   - 表情選擇器
   - 圖片上傳功能
   - 檔案上傳功能
   - 輸入預覽（對方可見正在輸入的內容）

3. **機器人互動**
   - 智能機器人應答
   - 常見問題推薦
   - 相似問題推薦
   - 機器人結果評價（有用/無用反饋）
   - 機器人對話轉人工客服

4. **留言功能**
   - 非工作時間或客服不在線時的留言提交
   - 支援文字和圖片留言
   - 留言狀態追蹤
   - 留言回覆展示

5. **服務評價**
   - 客服主動邀請評價
   - 使用者主動評價
   - 評分與評價內容提交
   - 問題是否解決的標記

6. **智能提示**
   - 即時輸入建議
   - 輸入關鍵詞相關問題推薦
   - 熱門問題展示

7. **訊息操作**
   - 訊息複製
   - 圖片預覽
   - 檔案下載
   - 上下文選單（右鍵選單）

### 網路通訊

聊天介面使用兩種通訊方式：

1. **WebSocket (STOMP)** - 用於即時訊息通訊
   - 訊息發送與接收
   - 狀態更新
   - 輸入預覽
   - 線上狀態維護

2. **HTTP請求** - 用於非即時操作
   - 會話初始化
   - 歷史訊息取得
   - 檔案上傳
   - 評價提交
   - 留言提交

### 客戶化配置

訪客端支援多種客戶化配置：

1. **主題設定**
   - 明暗模式切換
   - 自訂導航欄顏色
   - 自訂背景色和文字顏色

2. **多語言支援**
   - 內建多語言支援
   - 可選語言：中文、英文等

3. **介面佈局**
   - 導航欄顯示/隱藏
   - 寬窄螢幕自適應
   - 右側面板顯示/隱藏

4. **功能開關**
   - 留言功能開關
   - 評價功能開關
   - 機器人功能開關
   - 檔案上傳開關

### 上下文溝通

為了提供更智能的服務，訪客端會收集並利用以下上下文資訊：

1. **訪客資訊**
   - UID
   - 暱稱
   - 頭像
   - VIP級別
   - 自訂欄位

2. **瀏覽資訊**
   - 瀏覽器類型
   - 作業系統
   - 裝置資訊
   - 來源頁面
   - 頁面標題

3. **會話資訊**
   - 會話ID
   - 會話類型
   - 歷史訊息

### 技術實現細節

1. **狀態管理**
   - 使用Zustand管理全域狀態
   - 訊息列表、訪客資訊等狀態集中管理

2. **訊息處理**
   - 訊息發送佇列
   - 訊息狀態追蹤
   - 訊息重發機制

3. **即時預覽**
   - 使用防抖(debounce)技術優化即時預覽
   - 輸入內容智能建議

4. **網路容錯**
   - WebSocket斷線重連
   - 訊息發送失敗重試
   - 網路錯誤提示

5. **安全處理**
   - 訊息內容安全檢測
   - XSS防護
   - 敏感資訊過濾

### 參數配置

目前訪客端頁面參數以執行時 `chatConfig`、`browseConfig`、`theme` 序列化結果為準。空字串、`undefined`、`null` 預設不會寫入 URL；以下為常用參數及最新行為說明。

#### 必填參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| org | string | 企業 UID |
| t | string | 會話類型。常見值：`0` 一對一、`1` 工作群組、`2` 機器人、`16` 歷史會話 |
| sid | string | 會話 ID。根據 `t` 不同可表示客服 UID、工作群組 UID、機器人 UID 等 |

#### 常用顯示與主題參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| lang | string | 語言，例如 `zh-cn`、`zh-tw`、`en`、`ja-jp`、`ko-kr` |
| mode | string | 主題模式：`light`、`dark`、`system` |
| backgroundColor | string | 導航欄背景色，例如 `#0066FF` |
| textColor | string | 導航欄文字顏色 |
| title | string | 目前聊天頁瀏覽器 tab 標題 |
| navbar | string | 導航欄顯示控制。傳 `0` 表示隱藏，不傳則顯示 |
| navbarTheme | string | 導航欄主題 |
| qrcode | string | 目前對話二維碼按鈕顯示控制。預設 PC 端顯示、行動端隱藏；傳 `1`/`true` 強制顯示，傳 `0`/`false` 隱藏 |
| threadDetail | string | 會話詳情按鈕顯示控制。預設不顯示；傳 `1`/`true`/`yes`/`on` 時顯示 |
| visitorProfile | string | 訪客資料按鈕顯示控制。預設不顯示；傳 `1`/`true`/`yes`/`on` 時顯示 |
| preload | string | 預載入標記。屬於保留參數名，不透傳進 `extra` |
| loadHistory | string | 是否自動載入歷史訊息。傳 `1` 時啟用；相容簡寫參數 `history`，兩者任一生效即可，詳見 [歷史訊息](./message_history.md) |

#### 訪客與業務參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| uid | string | 系統內部使用者 ID。通常由系統產生，不建議業務側自行傳入 |
| visitorUid | string | 自訂訪客唯一標識，建議與業務使用者 ID 對齊 |
| nickname | string | 自訂訪客暱稱 |
| avatar | string | 自訂訪客頭像 URL |
| mobile | string | 自訂手機號 |
| email | string | 自訂信箱 |
| note | string | 自訂備註 |
| vipLevel | string | 訪客等級 |
| channel | string | 訪客來源渠道。建議優先使用後端 `ChannelEnum` 常量，例如 `WEB_VISITOR`、`WEB_FLOAT`、`WECHAT` |
| goodsInfo | string | 商品資訊 JSON 字串，詳見 [商品資訊對接](../integration/goods_info.md) |
| orderInfo | string | 訂單資訊 JSON 字串，詳見 [訂單資訊對接](../integration/order_info.md) |
| extra | string | 擴充欄位 JSON 字串。用於補充自訂業務上下文 |
| settingsUid | string | 設定項唯一 ID，主要用於除錯或指定特定配置 |
| shopUid | string | 店鋪唯一 UID，用於商品/訂單等業務資訊關聯店鋪，並隨二維碼連結透傳 |

#### 路由標籤參數（標籤路由）

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| tags | string | 工作群組文字會話的路由標籤 UID 清單，逗號分隔，例如 `tags=1165809330159873,1165809330259874`。僅在首次人工分配時按順序嘗試命中綁定的客服，未命中回退 `routingMode`，格式範例詳見 [標籤路由](./tag_routing.md) |

`tags` 的格式契約：

- 取值為路由標籤 **UID**（區分大小寫），字元集 `A-Za-z0-9_-`，單個 1–64 字元；去重後最多 10 個；解碼後參數總長不超過 1024 字元。
- URLSearchParams 已完成一次解碼，參數值不會再二次解碼；空項忽略，按首次出現順序去重。
- 參數名按忽略大小寫匹配（`tags`/`Tags` 均識別），但**只允許出現一個**參數；重複參數名、非法字元或超限值會直接終止初始化並提示錯誤，不會靜默按「無標籤」處理。
- 該參數只進入會話請求的 `routingTags` 欄位，不寫入 `/init`、訪客檔案 `tagList` 或 `extra`；快照在會話建立時固定，修改 URL 不會改變已有會話。
- 僅工作群組文字會話（`t=1`）生效；`/chat/config` 包裝連結會為其內嵌訊息 iframe 轉發並校驗 `tags`，其他 SDK 與渠道需自行透傳。

#### 會話行為參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| forceNewThread | string | 傳 `1`/`true`/`yes`/`on` 時強制建立新會話，而不是復用現有活動會話。配合 `tags` 使用時，只有新會話才採用新的路由標籤輸入 |
| autoSendBizInfo | string | 攜帶 `goodsInfo`/`orderInfo` 時是否自動傳送給客服。預設傳送；傳 `0`/`false`/`no`/`off` 時改為在輸入框確認後傳送 |

#### 除錯與灰度參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| debug | string | 除錯模式。SDK 內部布林值為 `true` 時會序列化為 `debug=1` |
| draft | string | 灰度模式標記。SDK 內部布林值為 `true` 時會序列化為 `draft=1` |

#### 平台客服與儲存參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| originThreadUid | string | 平台客服：來源會話 UID，用於使用者-商家糾紛溯源 |
| originOrgUid | string | 平台客服：來源會話所屬組織 UID |
| storeScope | string | 儲存命名空間隔離。傳 `platform` 時本頁持久化 key 落為 `*_PLATFORM` 後綴 |

#### 瀏覽上下文參數

| 參數名 | 類型 | 說明 |
| --- | --- | --- |
| browse | string | 瀏覽上下文 JSON 字串，內部通常包含 `referer`、`title`、`url` |

#### 自訂透傳參數

除上述欄位外，`chatConfig` 中其他非空欄位也會按 `key=value` 方式繼續透傳到聊天頁，適合承載業務自訂參數。注意：上表所有參數名（含 `tags`、`forceNewThread` 等）均為**保留參數名**，不會被併入 `extra` 自訂透傳。

### 參數序列化規則

為避免聯調時出現「為什麼 URL 沒帶上這個參數」的誤判，建議注意以下規則：

1. 空字串、`undefined`、`null` 不會進入最終 URL。
2. `debug`、`draft`、`loadHistory` 只有在值為 `true` 時才會分別輸出為 `debug=1`、`draft=1`、`loadHistory=1`。
3. `goodsInfo`、`orderInfo` 建議傳 JSON 字串；若在 SDK 內嵌模式下傳物件，SDK 會自動 `JSON.stringify` 後再拼接到 URL。
4. `extra` 建議傳 JSON 字串；若 `extra` 中包含 `goodsInfo` 或 `orderInfo`，SDK 會先移除這兩個重複欄位，再寫入 URL。
5. `browse` 由 `browseConfig` 合併序列化而來，最終統一進入一個 `browse` 參數，而不是拆成多個獨立 query 參數。
6. 手工拼接 URL 時，`title`、`browse`、顏色值以及任意 JSON 內容都應先做 URL 編碼。

`browse` 參數範例：

```bash
https://chat.example.com/chat?org=df_org_uid&t=1&sid=df_wg_uid&title=%E5%AE%A2%E6%9C%8D%E5%92%A8%E8%A9%A2&browse=%7B%22referer%22%3A%22https%3A%2F%2Fwww.example.com%2Flanding%22%2C%22title%22%3A%22%E6%B4%BB%E5%8B%95%E8%90%BD%E5%9C%B0%E9%A0%81%22%2C%22url%22%3A%22https%3A%2F%2Fwww.example.com%2Flanding%3Fsku%3D1001%22%7D
```

## 常見問題

### 如何跟已有使用者系統對接？將訪客資訊傳遞給客服端？

可以透過以下方式將已有使用者系統的資訊傳遞給客服端：

1. **URL參數傳遞**：在初始化聊天視窗時，透過URL參數傳遞使用者資訊

   ```bash
   https://chat.example.com?visitorUid=user123&nickname=張三&avatar=https://example.com/avatar.jpg&vipLevel=2
   ```

## 進階使用

### 相關功能

- [歷史訊息](./message_history.md) - 了解如何載入和展示歷史聊天記錄
- [標籤路由](./tag_routing.md) - 了解如何透過路由標籤將訪客定向分配給指定客服
- [商品資訊對接](../integration/goods_info.md) - 了解如何傳遞商品資訊給客服
- [訂單資訊對接](../integration/order_info.md) - 了解如何傳遞訂單資訊給客服
- [使用者資訊對接](../integration/user_info.md) - 了解如何傳遞使用者資訊給客服
- [千人千面](../integration/viplevel.md) - 了解如何根據使用者等級提供差異化服務
- [國際化](./i18n.md) - 了解如何支援多語言
