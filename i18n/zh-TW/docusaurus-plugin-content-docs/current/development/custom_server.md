---
sidebar_label: 自訂伺服器
sidebar_position: 86.1
---

<!-- markdownlint-disable MD060 MD033 -->

# 自訂伺服器配置指南

本文件面向**企業系統管理員、IT 維運人員以及終端員工**，介紹如何將微語 App 連線到企業私有化部署的伺服器。內容涵蓋伺服器申請、二維碼產生、手機掃碼或手動設定等完整操作步驟，無需關注底層程式碼技術細節。

> 如需一併配置 iOS APNs 離線推播，請參閱 [自訂伺服器與 APNs 推播對接](./custom_server_apns_push.md) 或 [iOS APNs 離線推播](./apns_push.md)。

---

## 1. 概述與準備工作

### 1.1 什麼是自訂伺服器

微語支援企業私有化部署。透過設定自訂伺服器，員工可以在微語 App 中直接連線公司內部或私有雲端伺服器，實現資料在企業自主可控的基礎設施內流轉。

### 1.2 準備清單

在開始設定前，請確認已備齊以下要素：

| 準備項 | 負責角色 | 說明 |
| --- | --- | --- |
| 企業自建伺服器 | 系統管理員 / 維運 | 已安裝並執行微語服務端，具備可存取的公網網域或內部網路 IP（支援 HTTPS/WSS） |
| 管理後台管理員帳號 | 系統管理員 | 具備組織管理權限，可發起自訂伺服器申請並產生二維碼 |
| 手機端微語 App | 終端員工 | 已在 iPhone 或 Android 手機上安裝微語最新用戶端 |

### 1.3 整體操作流程

```text
[步驟一：管理員發起申請]
       │
       ▼ 在管理後台「自訂伺服器」中填寫伺服器位址並送出
[步驟二：審核通過產生二維碼]
       │
       ▼ 管理員將專屬二維碼分發給員工，或告知伺服器位址
[步驟三：員工手機掃碼或手動填入]
       │
       ▼ 用戶端確認連線後自動返回登入頁面
[步驟四：帳號密碼登入，開始使用]
```

### 1.4 兩種接入方式：官方 App 版 vs. 自有源碼版

在開始操作前，請先根據企業實際情況確認您屬於以下哪一種接入方式：

- **方式 A：使用微語官方 App Store 版用戶端（大多數企業）**：需要先在管理後台**申請自訂伺服器**，待微語官方審核通過後產生二維碼，員工掃碼或手動填寫伺服器位址即可連線。
- **方式 B：已取得行動端 weiyu 源碼，自行編譯發布（開發者路線）**：直接修改源碼中的伺服器位址常數為您的私有化部署伺服器位址，App 啟動即預設連線企業伺服器，**無需申請自訂伺服器**，員工也無需掃碼設定。

| 對比項 | 方式 A：官方 App Store 版 | 方式 B：自有源碼版 |
| --- | --- | --- |
| 員工連線伺服器 | 掃碼或手動填寫伺服器位址 | 源碼內建，無需設定 |
| 是否需後台申請自訂伺服器 | **是** | **否** |

---

## 2. 管理員在後台啟用與產生伺服器二維碼

1. 登入[微語管理後台](https://www.weiyuai.cn/admin)。
2. 依序點選左側導覽列：**「組織管理」->「組織」**。
3. 在組織資訊或伺服器配置區域，找到**「自訂伺服器」**選項：
   - 點選**「發起申請」**按鈕。
   - 在**「伺服器位址」**中填入企業的對外服務網域或 IP（例如 `im.yourcompany.com`）。
4. 待微語官方管理員審核通過之後，重新整理頁面，點選**「二維碼」**按鈕，系統將自動產生包含企業伺服器連線位址的專屬二維碼。

> 📷 **[截圖佔位 1-1]** 管理後台組織設定頁中的自訂伺服器配置區與二維碼展示彈窗  

![admin_custom_server_create](/img/development/apns/admin_custom_server_create.png)

![admin_custom_server_qr](/img/development/apns/admin_custom_server_qr.png)

---

## 3. 手機端連線企業伺服器

### 3.1 掃碼快速連線（推薦）

1. 在 iPhone 上開啟微語用戶端。
2. 處於未登入的登入頁面時，點選右上角或底部的**「自訂伺服器」**或掃碼圖示。
3. 允許微語使用相機權限，對準管理後台螢幕上的**專屬伺服器二維碼**進行掃描。
4. 掃描完成後，用戶端將自動填入伺服器網域與連接埠，介面彈出**「確認連線此伺服器」**提示。
5. 點選**「確認並返回登入」**，返回登入頁面，輸入企業分配給您的工號/帳號及密碼即可登入。

> 📷 **[截圖佔位 1-2]** 行動端登入頁面掃碼入口及掃碼確認連線頁面  

import mobile_scan_connect from '/img/development/apns/mobile_scan_connect.png';
import mobile_scan_server from '/img/development/apns/mobile_scan_server.png';

<img src={mobile_scan_connect} alt="mobile_scan_connect" width="360" />
<img src={mobile_scan_server} alt="mobile_scan_server" width="360" />

### 3.2 手動新增伺服器位址（備用方式）

若由於無電腦螢幕、異地辦公或相機不可用等原因無法掃碼：

1. 在首頁點選 扫一扫，點選扫一扫頁面右上角編輯按鈕，進入「伺服器設定」介面。
2. 逐項輸入管理員提供的連線參數：
   - **伺服器網域/IP**：例如 `im.yourcompany.com` 或 `192.168.1.100`。
     :::info 只需填寫網域，無需帶 https:// 前綴
     - 網域（如 `im.yourcompany.com`）自動使用 **HTTPS/WSS** 加密連線；
     - 內部 IP（如 `192.168.1.100`）自動使用 **HTTP/WS** 並附加預設連接埠（API `9003`、WebSocket `9885`）；
     - 若不小心貼上了 `http://` 或 `https://` 前綴，輸入框會**自動去除**，無需手動刪除。
     :::
   - **連接埠**：預設通常為標準 HTTPS 連接埠 `443` 或微語預設服務連接埠 `9003`（網域無需填連接埠；內部 IP 會自動補預設連接埠，僅在使用非預設連接埠時才需要手動填寫）。
3. 點選**「確認並返回登入」**，測試通過後返回登入頁面即可正常登入。

> 📷 **[截圖佔位 1-3]** 行動端手動輸入伺服器位址表單頁面  

import mobile_scan_server_scan from '/img/development/apns/mobile_scan_server_scan.png';
import mobile_scan_server_add from '/img/development/apns/mobile_scan_server_add.png';

<img src={mobile_scan_connect} alt="mobile_scan_connect" width="260" />
<img src={mobile_scan_server_scan} alt="mobile_scan_server_scan" width="260" />
<img src={mobile_scan_server_add} alt="mobile_scan_server_add" width="260" />

### 3.3 多伺服器切換與一鍵恢復預設官方伺服器

微語用戶端貼心支援**儲存多條伺服器歷史紀錄**，方便技術支援或跨部門員工在不同環境間無縫切換：

- **切換不同伺服器**：在「伺服器列表」中，點選任一已儲存的伺服器即可快速切換為目前活動伺服器。
- **一鍵恢復預設**：若測試完成需要切回官方雲端服務，只需在列表中點選**「預設伺服器」**，即可瞬間重置為官方雲端節點。

> 📷 **[截圖佔位 1-4]** 行動端多伺服器歷史列表及一鍵恢復預設按鈕  

import mobile_scan_server_ui from '/img/development/apns/mobile_scan_server_ui.png';
import mobile_scan_server_list from '/img/development/apns/mobile_scan_server_list.png';

<img src={mobile_scan_server_ui} alt="mobile_scan_server_ui" width="260" />
<img src={mobile_scan_server_list} alt="mobile_scan_server_list" width="260" />
<img src={mobile_scan_server_add} alt="mobile_scan_server_add" width="260" />

---

## 4. 常見問題與排錯（伺服器連線）

| 常見現象 | 可能原因 | 排查與解決方法 |
| --- | --- | --- |
| 掃碼後提示「無法連線伺服器」或請求逾時 | 1. 填寫的網域解析未生效<br />2. 手機網路無法存取內部 IP<br />3. 防火牆攔截了服務連接埠 | 1. 確認手機處於公司同一區域網路（Wi-Fi），或網域已做公網解析。<br />2. 檢查微語伺服器對應連接埠（預設 `9003`、`443`）是否在路由器/安全群組對外放通。<br />3. 使用手機 Safari 瀏覽器直接開啟該網域，確認能否顯示登入頁。 |

## 相關文件

- [自訂伺服器與 APNs 推播對接](./custom_server_apns_push.md)：自訂伺服器與 APNs 推播完整對接流程
- [iOS APNs 離線推播](./apns_push.md)：APNs 憑證設定與離線推播測試

## 參考連結

- [微語管理後台](https://www.weiyuai.cn/admin)
- [下載微語iOSApp](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586)
- [下載微語AndroidApp](https://www.weiyuai.cn/download/weiyu-android.apk)
