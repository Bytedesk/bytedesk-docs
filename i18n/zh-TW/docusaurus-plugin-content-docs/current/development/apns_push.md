---
sidebar_label: APNs 離線推播
sidebar_position: 86.2
---

<!-- markdownlint-disable MD060 MD033 -->

# iOS APNs 離線推播配置指南

本文件面向**企業系統管理員、IT 維運人員以及終端員工**，介紹如何配置蘋果 APNs（Apple Push Notification service）離線推播：包含推播憑證匯入、環境模式選擇、手機通知權限開啟、裝置 Token 同步以及測試推播全鏈路驗證。

> 員工手機需先連線企業伺服器方可收到來自該伺服器的推播，連線方法請參閱 [自訂伺服器](./custom_server.md)；完整對接流程請參閱 [自訂伺服器與 APNs 推播對接](./custom_server_apns_push.md)。

---

## 1. 概述與準備工作

### 1.1 什麼是 iOS APNs 離線推播

當員工退出微語 App 或手機處於鎖定螢幕狀態時，後台處理程序會被系統掛起。蘋果 APNs（Apple Push Notification service）通道負責將新對話、新工單或緊急通知以橫幅或聲音的形式及時送達員工手機，確保工作協同不漏接。

### 1.2 準備清單

在開始設定前，請確認已備齊以下要素：

| 準備項 | 負責角色 | 說明 |
| --- | --- | --- |
| APNs 推播憑證（.p12） | 系統管理員 / 維運 | 從 Apple Developer 開發者帳號匯出的包含私鑰的 `.p12` 格式推播憑證 |
| 憑證密碼（Password） | 系統管理員 / 維運 | 匯出 `.p12` 憑證時設定的保護密碼（若未設定可留空） |
| 應用程式識別碼（Bundle ID） | 系統管理員 / 維運 | iOS 用戶端的應用唯一識別碼（例如 `com.kefux.im`），必須與憑證保持一致 |
| 手機端微語 App | 終端員工 | 已在 iPhone 或 iPad 上安裝微語最新用戶端 |

### 1.3 整體操作流程

```text
[步驟一：伺服器設定 APNs 憑證]
       │
       ▼ 管理員在後台匯入 .p12 憑證並設定環境（開發/生產）
[步驟二：行動端同步推播 Token]
       │
       ▼ 員工手機開啟通知權限，登入後自動向伺服器回報裝置識別碼
[步驟三：測試推播與排錯驗收]
       │
       ▼ 管理員在後台點選「測試推播」，員工手機鎖定螢幕接收橫幅通知
```

### 1.4 兩種接入方式：官方 App 版 vs. 自有源碼版

在開始操作前，請先根據企業實際情況確認您屬於以下哪一種接入方式。**兩種方式的憑證取得途徑與 Bundle ID 設定存在關鍵差異**：

#### 方式 A：使用微語官方 App Store 版用戶端（大多數企業）

如果員工使用的是從蘋果 App Store 下載的官方 [微語](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586) App：

- **為什麼不能自行製作憑證**：推播憑證必須與 App 的 Bundle ID 綁定。官方 App 使用的是微語官方的蘋果開發者帳號與簽署，企業無法（也不允許）用自己的開發者帳號為該 Bundle ID 簽發推播憑證。
- **正確的對接流程**：
  1. 前往[微語官方網站](https://www.weiyuai.cn/admin) **申請自訂伺服器**。
  2. 微語官方審核通過您的伺服器資訊後，**聯絡微語官方人員取得對應的 `.p12` 推播憑證及憑證密碼**。
  3. 將取得的憑證匯入至您的微語管理後台（見本文件第 2 章）。
- **憑證設定要點**：
  - **Bundle ID**：必須填寫 `com.kefux.im`
  - **環境模式**：選擇**「生產環境」**（App Store 發布版必須使用生產環境）。
  - **狀態**：必須設為**「啟用」**。

#### 方式 B：已取得行動端 weiyu 源碼，自行編譯發布（開發者路線）

如果企業已經拿到微語行動端 weiyu 的源碼並計劃自行打包分發：

- **無需申請自訂伺服器**：直接修改源碼中的伺服器位址常數為您的私有化部署伺服器位址，App 啟動即預設連線企業伺服器（詳見 [自訂伺服器](./custom_server.md)）。
- **憑證自行製作**：使用貴司自己的 Apple 開發者帳號建立與 App Bundle ID 匹配的推播憑證，匯出 `.p12` 後匯入至管理後台即可。
- **環境模式**：按照第 2.3 節規則選擇——Xcode 直連除錯選「開發環境」，正式分發（企業簽名/TestFlight/App Store）選「生產環境」。

| 對比項 | 方式 A：官方 App Store 版 | 方式 B：自有源碼版 |
| --- | --- | --- |
| 憑證來源 | 微語官方提供 | 企業自行製作 |
| 憑證申請途徑 | 官網申請自訂伺服器，審核通過後聯絡官方取得 | Apple Developer 後台自行建立匯出 |
| Bundle ID | 固定為 `com.kefux.im` | 以源碼實際設定為準 |
| 環境模式 | 固定選擇「生產環境」 | 按建置類型選擇（見 2.3 節） |
| 是否需後台申請自訂伺服器 | **是** | **否** |

---

## 2. 管理後台配置 iOS APNs 推播憑證

### 2.1 憑證基本概念說明

- **.p12 憑證檔案**：包含企業向蘋果申請的推播權限私鑰，是服務端代表您的 App 與蘋果推播伺服器建立加密信任交握的唯一通行憑證。
- **Bundle ID（應用程式識別碼）**：與您的 iOS App 安裝包完全相符的唯一識別碼（大小寫敏感）。
- **憑證密碼**：在 Mac 的「鑰匙圈存取」中匯出該 `.p12` 檔案時使用者自行設定的保護密碼。

### 2.2 在微語管理後台匯入 APNs 憑證

1. 使用超級管理員帳號登入微語管理後台。
2. 依序點選左側導覽列：**「超級管理」->「推播」->「APNS 憑證」**。
3. 點選頁面右上角的**「新增憑證」**按鈕，展開配置抽屜：
   - **憑證名稱**：輸入便於識別的名稱，例如 `微語 iOS 正式推播憑證-2026`。
   - **Bundle ID**：輸入 App 對應的套件名稱（例如 `com.kefux.im`）。
   - **憑證檔案（p12）**：點選上傳本機儲存的 `.p12` 憑證檔案。
   - **憑證密碼**：輸入匯出憑證時設定的密碼（若未加密則留空）。
   - **環境模式**：選擇是**「開發環境」**還是**「生產環境」**（判定方法見下文 2.3 節）。
   - **狀態**：勾選**「啟用」**。
4. 確認資訊無誤後，點選底部的**「儲存」**。

> 📷 **[截圖佔位 2-1]** 管理後台 APNs 憑證列表及新增憑證抽屜表單  

![super_apns_p12](/img/development/apns/super_apns_p12.png)

![super_apns_p12_create](/img/development/apns/super_apns_p12_create.png)

### 2.3 開發環境（Sandbox）與生產環境（Production）選擇規則

:::warning 環境選錯將導致推播被蘋果伺服器無聲丟棄
蘋果對推播通道的環境有著極為嚴格的區分。請嚴格按照以下標準進行配置：

- **開發環境（Sandbox / 沙盒）**：僅適用於開發技術人員透過 Mac 電腦使用 Xcode 直接編譯安裝到測試手機上的 Debug 版本。
- **生產環境（Production）**：**所有正式提供給員工使用的版本**（包括 App Store 商店下載、蘋果官方 TestFlight 測試版、企業簽名的內部測試發布包）**必須全部選擇生產環境**！
:::

---

## 3. 行動端開啟通知與同步推播 Token

### 3.1 手機端系統通知權限授予

只有在員工手機授予了系統級通知權限後，推播訊息才能被正常呈現。

1. **首次開啟授權**：新安裝並開啟微語 App 時，系統會彈出系統對話方塊：**「微語」想要傳送通知給您**，請務必點選**「允許」**。
2. **未授權補救指引**：
   - 開啟 iPhone 的**「設定」**。
   - 向下捲動找到並點選**「微語」**（或前往「設定」->「通知」->「微語」）。
   - 開啟**「允許通知」**開關。
   - 勾選提醒位置：**「鎖定螢幕」**、**「通知中心」**、**「橫幅」**全部點亮，橫幅樣式推薦設為**「持續」**。
   - 開啟**「聲音」**與**「標記」**（角標）。

> 📷 **[截圖佔位 3-1]** iPhone 系統授權彈窗及手機系統設定中通知開關配置介面  

import mobile_ios_notification from '/img/development/apns/mobile_ios_notification.png';
import mobile_ios_notification_allow from '/img/development/apns/mobile_ios_notification_allow.png';
import mobile_ios_notification_settings from '/img/development/apns/mobile_ios_notification_settings.png';
import mobile_ios_notification_perm from '/img/development/apns/mobile_ios_notification_perm.png';
import mobile_ios_notification_open from '/img/development/apns/mobile_ios_notification_open.png';

<img src={mobile_ios_notification} alt="mobile_ios_notification" width="260" />
<img src={mobile_ios_notification_allow} alt="mobile_ios_notification_allow" width="260" />
<img src={mobile_ios_notification_open} alt="mobile_ios_notification_open" width="260" />
<img src={mobile_ios_notification_settings} alt="mobile_ios_notification_settings" width="260" />
<img src={mobile_ios_notification_perm} alt="mobile_ios_notification_perm" width="260" />

> 長按上述第三幅中：訊息通知，進入除錯頁面

import mobile_ios_notification_debug from '/img/development/apns/mobile_ios_notification_debug.png';

<img src={mobile_ios_notification_debug} alt="mobile_ios_notification_debug" width="260" />

### 3.2 登入後裝置 Token 自動同步機制

員工在手機上輸入帳號密碼成功登入後：

1. 微語 iOS App 會在後台默默向蘋果官方推播服務請求本台手機的唯一推播憑證（Device Token）。
2. App 自動呼叫後台介面，將目前登入員工帳號與該裝置 Token 進行綁定註冊。
3. **整個過程全自動進行，普通員工無需進行任何繁瑣的手工設定**。

### 3.3 管理員在後台核對裝置線上綁定記錄

管理員可以在後台驗證員工裝置是否已順利回報綁定：

1. 登入微語管理後台。
2. 進入**「超級管理」->「推播」->「APNS Token」**。
3. 在裝置列表中，可以根據員工帳號、時間搜尋：
   - 核對**「裝置平台」**是否為 `iOS`。
   - 查看**「綁定帳號」**與**「裝置識別碼」**是否正常展示。
   - 記錄存在即說明該員工手機已成功與推播系統交握就緒。

> 📷 **[截圖佔位 3-2]** 管理後台裝置綁定列表中的 iOS 裝置對帳記錄展示  

![super_push_token](/img/development/apns/super_push_token.png)

---

## 4. 發起測試推播與實機驗證

### 4.1 管理後台發起單裝置測試推播

為驗證從服務端到蘋果伺服器、再到員工手機的整個通道是否暢通，系統提供了便利的線上除錯測試功能：

1. 在管理後台**「超級管理」->「推播」->「APNS Token」**列表中。
2. 找到需要測試的目標員工或測試機對應的記錄行。
3. 點選右側操作欄的**「測試推播」**按鈕。
4. 在彈出的「測試推播」對話方塊中：
   - **推播標題**：輸入測試標題（例如 `微語離線測試提醒`）。
   - **推播內容**：輸入測試內容（例如 `這是一條來自微語管理後台的即時測試通知，請查收！`）。
5. 點選**「發送」**。

> 📷 **[截圖佔位 4-1]** 管理後台裝置綁定操作欄「測試推播」按鈕及彈出的測試表單  

![super_push_token_push](/img/development/apns/super_push_token_push.png)

### 4.2 手機端接收驗證

1. **測試前準備**：請將目標 iPhone 手機按電源鍵**鎖定螢幕**，或將微語 App 退到手機後台。
2. **觀察通知到達**：
   - 發送後 1~3 秒內，手機螢幕點亮並伴隨提示音，頂部彈出橫幅提醒。
   - 橫幅顯示在後台填寫的標題與內容。
3. **點選互動**：點選該橫幅通知，系統自動拉起微語 App，並順暢進入工作主介面。

> 📷 **[截圖佔位 4-2]** iPhone 手機鎖定螢幕狀態下接收到的測試推播橫幅通知效果實拍  

import super_push_token_ios from '/img/development/apns/super_push_token_ios.png';

<img src={super_push_token_ios} alt="super_push_token_ios" width="260" />

### 4.3 查看推播歷史與狀態

管理員可在後台追溯每次推播的底層執行狀態：

1. 進入**「超級管理」->「推播」->「APNS Push」**。
2. 查看對應的測試記錄，確認**「推播狀態」**顯示為 `SUCCESS`（成功）。
3. 如遇異常，可展開詳情查看蘋果返回的診斷提示。

> 📷 **[截圖佔位 4-3]** 超級管理後台「APNs 推播」記錄表格展示發送狀態和時間  

![super_push_token_history](/img/development/apns/super_push_token_history.png)

---

## 5. 常見問題與排錯手冊（推播相關）

| 常見現象 | 可能原因 | 排查與解決方法 |
| --- | --- | --- |
| 後台測試推播成功，但手機完全沒有通知提示 | 1. 手機系統通知權限未開啟<br />2. 手機開啟了「勿擾模式」或「專注模式」<br />3. App 正在前台展示中 | 1. 前往手機「設定」->「微語」->「通知」，確認「允許通知」和「鎖定螢幕」已全部開啟。<br />2. 檢查 iPhone 控制中心是否開啟了勿擾模式或睡眠專注模式。<br />3. 推播主要用於離線/後台提醒，測試時請將 App 切入後台或按下電源鍵鎖定螢幕。 |
| 後台點選測試推播報錯 `BadDeviceToken` | 1. 憑證環境與用戶端版本不匹配<br />2. App 被解除安裝重裝後裝置 Token 變動但尚未重新登入 | 1. 重點檢查：正式打包的 App 必須配置**生產環境**憑證，沙盒（開發）憑證無法向生產 App 發送推播。<br />2. 開啟手機 App 重新登入一次，使最新的裝置 Token 重新整理回報至後台。 |
| 後台提示憑證密碼錯誤或憑證已過期 | 1. 匯入時輸入的密碼有誤<br />2. 蘋果推播憑證有效期（通常為 1 年）已滿 | 1. 重新核對匯出 `.p12` 時的保護密碼。<br />2. 登入 Apple Developer 官網檢查憑證到期時間，重新產生並匯出 `.p12`，在微語後台匯入更新。 |
| 員工換新手機或多裝置登入，收不到通知 | 裝置綁定記錄對應了舊手機的 Token | 員工在新手機上登入後，用戶端會自動回報新的裝置 Token。管理員可在後台「裝置綁定」列表中核對該帳號對應的最新裝置記錄。 |

## 相關文件

- [自訂伺服器](./custom_server.md)：企業私有化伺服器接入配置
- [自訂伺服器與 APNs 推播對接](./custom_server_apns_push.md)：自訂伺服器與 APNs 推播完整對接流程

## 參考連結

- [微語管理後台](https://www.weiyuai.cn/admin)
- [下載微語iOSApp](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586)
- [下載微語AndroidApp](https://www.weiyuai.cn/download/weiyu-android.apk)
