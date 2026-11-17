---
sidebar_label: Laya 意圖辨識與路由
sidebar_position: 87
---

# Laya 意圖辨識與路由

**狀態：業務整合方案待確認；診斷介面已實作。** 微語提供匿名 `GET /ollama/laya?message=...` 與 `POST /ollama/laya` 用於本機協定測試，但共用決策適配器、決策設定綁定與業務路由仍為提案。診斷介面已對接本機 Ollama 0.40.3 的 `laya:latest` 完成測試；這僅驗證連通性與回應結構，不代表分類品質或正式環境可用性驗收。

**Laya 是首個適配選項，不是供應商鎖定。** 決策層規劃支援透過設定選擇 provider/model，包括阿里雲（`dashscope`）與智譜（`zhipuai`）的 API 適配。已有供應商註冊不代表其專用決策適配已經存在。

## 1. 模型選擇與語言准入

[Laya](https://github.com/NandhaKishorM/laya) 是 Convai Innovations 發布的非自迴歸決策模型家族，輸出有限範圍內的強型別判斷，而非聊天回覆。權重開放不代表分類不會出錯。

| 檢查點 | 架構 / 參數量 | 官方輸入預算 | 語言與可用方式 |
| --- | --- | --- | --- |
| `laya` | ModernBERT-large / 421M | 每問題 512 tokens，包含指令、選項描述與 state | 僅英文；[Ollama 預設模型](https://ollama.com/library/laya) |
| `laya-multilingual` | mmBERT-base / 322M | 預設 1024；專案 SDK 文件支援明確指定 `max_len` 至 8192 | 100+ 語言；獨立檢查點，不包含在 Ollama `laya` 中 |
| `laya-typed-decisions` | ModernBERT-large / 421M | 1024 | 獨立 typed-decisions 工作流，不包含在 Ollama `laya` 中 |

先進行**僅英文的協定概念驗證（POC）**。中文、繁體中文、中英混合及語言不確定的流量保留既有鏈路。寫雙語選項不會讓英文模型自動具備多語言能力。獨立多語言服務需要另行確認協定、部署與品質評估，不能只改 Ollama 的 `model` 欄位就視為支援。

上述英文准入僅針對預設 Laya 適配器，不是所有提供方的共同限制。中文也可選擇通過獨立能力驗證與品質驗收的阿里雲、智譜等 API 模型；每個 provider/model 分別宣告支援的任務、語言、輸入上限及評估依據欄位。

預設模型會截斷過長輸入。應限制每個問題的完整輸入，而不是只統計訊息字元；採用對應檢查點的 tokenizer 或經過驗證的等價實作。保留關鍵否定與近期上下文，不得靜默截斷長會話或丟棄候選工具：無法符合預算時應棄權，並按已確認策略回退。

## 2. 直接呼叫 Ollama API

前置條件：按模型頁要求執行 Ollama **0.40.0 或更新版本**，並下載模型：

```bash
ollama pull laya
```

決策推論使用 `POST /v1/systemone`，不是 `/api/chat` 或 `/api/generate`。現有 Spring AI `OllamaChatModel` 與 Ollama4j 聊天呼叫不提供這個決策介面。模型頁目前建議透過 HTTP 或指向 Ollama 的 TypeSafe SDK 推論；這不影響用 `ollama pull` 下載模型。

| 請求欄位 | 形狀與限制 |
| --- | --- |
| `model` | `laya` |
| `state` | 字串、JSON 物件或陣列 |
| `questions` | 1–64 個命名問題；按問題名稱關聯答案，不依賴物件順序 |
| `keep_alive` | 可選駐留時長，如 `10m`；不是逾時，也不保證已經預熱 |

| 問題型別 | `criteria` | 答案 |
| --- | --- | --- |
| `choice` | 2–26 個選項到描述的對映；單個描述值可為 `null`，如 `{"billing": null, "other": null}` | `choice`、`probabilities`、`confidence` |
| `noul` | 可選的 `"true"`、`"false"` 描述對映 | `noul`：為真的機率；沒有 `confidence` 欄位 |
| `score` | 2–26 個等級描述的陣列，從低到高、從 0 編號 | `score`、`legend`、`probabilities`、`confidence` |

單個 choice 建議約 20 個選項以內，按需加入明確的 `other` 或 `none`。官方沒有把整個 `choice.criteria` 定義為可空。`score` 是機率加權等級，可為小數，不是機率，也不是自動生效的業務優先級。`confidence` 表示分佈集中度，**不是答案正確率**；即使是模型輸出的機率，也需要在目標業務上驗證與校準。

### 請求範例

各語言版指南有意保留英文輸入。此範例涵蓋三類判斷，不代表已經實作轉人工或緊急度路由。

```bash
curl --fail-with-body --connect-timeout 3 --max-time 60 \
  http://localhost:11434/v1/systemone \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "laya",
    "keep_alive": "10m",
    "state": "We were charged twice. Please refund the duplicate. I need a human agent today.",
    "questions": {
      "intention": {
        "type": "choice",
        "instructions": "Classify the primary customer-service intent.",
        "criteria": {
          "consult": "Asking about products, pricing, or usage",
          "complaint": "Dissatisfaction, billing dispute, or refund claim",
          "suggestion": "Suggestion or feature request",
          "other": "None of the above"
        }
      },
      "need_agent": {
        "type": "noul",
        "instructions": "Does the customer explicitly request a human agent?"
      },
      "urgency": {
        "type": "score",
        "instructions": "Rate the urgency expressed in this message.",
        "criteria": ["No urgency stated", "Wants timely attention", "Explicit critical deadline or blocking issue"]
      }
    }
  }'
```

60 秒上限僅用於可能包含模型載入的手工 POC，**不是線上訪客請求的預算**。

### 示意回應，不是實測結果

```json
{
  "model": "laya",
  "answers": {
    "intention": {
      "type": "choice",
      "choice": "complaint",
      "probabilities": {"consult": 0.05, "complaint": 0.91, "suggestion": 0.01, "other": 0.03},
      "confidence": 0.88
    },
    "need_agent": {"type": "noul", "noul": 0.92},
    "urgency": {
      "type": "score",
      "score": 1.2,
      "legend": {"0": "No urgency stated", "1": "Wants timely attention", "2": "Explicit critical deadline or blocking issue"},
      "probabilities": {"0": 0.1, "1": 0.6, "2": 0.3},
      "confidence": 0.4
    }
  }
}
```

必須驗證答案名稱、型別、候選成員、數值有限性、機率範圍及機率和（允許有文件約定的浮點誤差），並核對 score 等級與提交的量表一致。缺欄位或格式錯誤不能偽裝成成功的 `other`、`none` 或零分。可選的 usage 中繼資料不參與路由判定。

### 微語診斷介面（已實作）

`SpringAIOllamaChatController` 提供匿名 **`GET /ollama/laya?message=...`** 與 **`POST /ollama/laya`**，與既有 `/ollama` 存取策略一致，不需要登入或授權標頭。僅在可信本機診斷環境啟用，正式環境保持 debug 關閉。伺服器端所需設定：

```properties
bytedesk.debug=true
spring.ai.ollama.chat.enabled=true
spring.ai.ollama.base-url=http://127.0.0.1:11434
```

控制器沿用現有 chat-enabled 條件，需確認目前生效的 profile 已啟用。一般聊天模型設定保持獨立，不要將聊天模型改成 `laya`。

透過 GET 查詢參數測試，自動進行 URL 編碼：

```bash
curl --get --fail-with-body --connect-timeout 3 --max-time 65 \
  http://localhost:9003/ollama/laya \
  --data-urlencode 'message=We were billed twice. Please refund the duplicate. I need a human agent today.'
```

仍支援 POST JSON 請求：

```bash
curl --fail-with-body --connect-timeout 3 --max-time 65 \
  http://localhost:9003/ollama/laya \
  -H 'Content-Type: application/json' \
  -d '{"message":"We were billed twice. Please refund the duplicate. I need a human agent today."}'
```

- GET 必須提供 `message` 查詢參數，POST 則在 JSON 請求中提供；兩者均要求非空白訊息，Java `String.length()` 不超過 1000。請使用簡短的英文虛構範例：GET 查詢字串可能進入瀏覽器歷史、代理日誌與存取日誌，不要傳入客戶資料或秘密。字元上限不等於透過 tokenizer 驗證完整的 512-token 預算，不可作為正式環境輸入保護。
- 伺服器端固定模型 `laya`、`keep_alive=10m` 及三道問題：`intention`（`choice`：consult/complaint/suggestion/other）、`need_agent`（`noul`）、`urgency`（`score`：0–2）。呼叫方不能選擇目的位址、模型或量表。
- HTTP 請求使用伺服器端設定的 Ollama 位址及 `/v1/systemone`；連線逾時 3 秒，讀取逾時 60 秒。診斷時限用於容納模型載入，不取代擬議線上路由預算。
- 成功回傳 `JsonResult`，`code: 200`，`data` 保留原生決策回應及可用的 usage 中繼資料，不為 `noul` 偽造 confidence。介面驗證必要答案型別、候選成員、信心度/機率值範圍及有限分數；完整分佈與量表驗證仍屬於擬議業務適配器。
- 無效輸入回傳 HTTP 400；debug 關閉時回傳 HTTP 403，禁止推論。控制器未啟用時該路由不存在。上游 HTTP 錯誤、空/無效決策回應及無法解析的 JSON 回傳 HTTP 502；連線失敗/讀取逾時回傳 HTTP 503，不向呼叫方洩露上游錯誤本文。GET 與 POST 均透過 `POST /v1/systemone` 呼叫 Ollama。
- 此介面不持久化分類、不匹配工具、不轉人工、不修改佇列，也未實作多提供方切換。

執行不依賴真實模型的控制器測試：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=SpringAIOllamaChatControllerTest test
```

真實模型冒煙測試需明確啟用，僅向本機回環位址傳送固定的英文虛構訊息。確認本機 Ollama 已執行並安裝 `laya` 後執行：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=SpringAIOllamaChatControllerTest -Dbytedesk.test.laya.live=true test
```

驗證結果：啟用 live 標記後 28 項測試全部通過，包含匿名 GET/POST、兩種方法的輸入驗證與 debug 限制，以及 MockMvc 經控制器呼叫本機已安裝模型。方法安全攔截器啟用時的匿名存取也已單獨驗證。未宣稱完成完整應用程式啟動或部署後的端到端測試。

## 3. 既有程式碼與整合邊界

下列路徑相對於倉庫根目錄，描述的是已有錨點，而非新增介面。

| 既有位置 | 已核實行為與設計約束 |
| --- | --- |
| `modules/ai/.../service/IntentRecognitionHelper.java` | 工具意圖模型路徑使用結構化回呼與 `BeanOutputConverter`，不是通用會話分類入口 |
| `modules/ai/.../service/IntentRecognitionResult.java` | 包含 `shouldCallTool`、**清單** `matchedTools` 與 `reason`；保留多工具語義 |
| `modules/ai/.../robot_tool/RobotToolsSettingsEntity.java` | 意圖辨識預設關閉；`intentTimeoutMs` 預設 1500 |
| `modules/ai/.../robot_tool/RobotToolIntentResolver.java` | 社群版 SPI；無實作時由呼叫方使用空上下文，不得讓社群模組依賴企業工具實體 |
| `modules/core/.../thread/enums/ThreadIntentionTypeEnum.java` | `CONSULT`、`COMPLAINT`、`SUGGESTION`、`OTHER`；有列舉不等於有完整自動分類鏈路 |
| `modules/ai/src/main/resources/ai/providers.json` 與 `ai/models.json` | 已有 Ollama provider；決策模型不得混入 TEXT 聊天模型選擇 |

縮寫 Java 路徑中的 `...`，在對應模組分別展開為 `src/main/java/com/bytedesk/ai` 或 `src/main/java/com/bytedesk/core`。

知識庫 `IntentionDetectionServiceImpl` 的實作已被註解。啟用會話標籤或佇列路由之前，必須找到並測試真實觸發點、持久化位置、組織隔離與下游消費方。僅將通過驗證的 `consult/complaint/suggestion/other` 按白名單對映至列舉；異常回應不是合法的 `OTHER`。

## 4. 擬議適配器與路由語義

在 `modules/ai` 內使用精簡、供應商無關的 `DecisionModelClient` 契約，由決策設定選擇適配器，不在意圖辨識中寫死 `LayaClient`。業務 `DecisionRequest` 攜帶任務、受限 state、合法類別/工具與截止時間；`DecisionResult` 攜帶正規化狀態、命中類別/工具或分數、provider/model 識別，以及可選且說明語義的評估依據。Laya 專用問題 DTO 保留在其適配器內；基於 `RestClient` 的 `LayaClient` 可直接實作契約，不額外堆疊包裝層。

| 擬議適配器 | 協定邊界 | 接入狀態 |
| --- | --- | --- |
| Ollama / Laya | 上文的原生 `/v1/systemone` | 已有診斷介面；共用業務適配器待實作 |
| 阿里雲 / `dashscope` | 核實選定模型/服務 API，適配原生決策或經驗證的結構化輸出 | 規劃 API 接入，具體型號與端點待確認 |
| 智譜 / `zhipuai` | 核實選定模型/服務 API，適配原生決策或經驗證的結構化輸出 | 規劃 API 接入，具體型號與端點待確認 |
| Jev 或其他提供方 | 各自核實後的 API 與能力宣告 | 擴充候選，不要求首期完成 |

該表不宣稱阿里雲、智譜提供 `/v1/systemone` 或 Laya 等價專用模型。已有客戶端能力合適時應複用，但須區分**原生決策推論**與**聊天模型結構化分類**。業務契約不強制所有提供方實作 Laya 三種原語，不支援的任務應明確拒絕。原生機率或置信度缺失時維持缺失，不填零、不編造；模型產生的自報「置信度」不得當作校準機率或直接套用 Laya 閾值。

Laya 適配器內部，choice 使用允許描述值為空的 `Map<String, String>`，score 使用 `List<String>`，noul 使用可選 true/false 描述對映；結構化 state 使用有邊界的 JSON 表示，避免整個服務透傳未經驗證的 `Object`。Laya 的 512-token、64 問題限制不能作為所有提供方的統一限制。

擬議流程：

```text
既有意圖前置檢查 + 設定選定 provider/model 的能力准入
  -> 關閉或不符合准入：維持既有路徑
  -> shadow：僅既有路徑控制業務；選定提供方無副作用地進行比對
  -> 經批准的 active：選定適配器 -> 驗證 -> 按提供方/模型/任務評測的門檻
       MATCH：將合法模型命中交給原有匹配模式處理
       NO_MATCH：有效的模型否定結果，不重新呼叫 LLM 推翻它
       ABSTAIN：不支援、歧義、輸入超限或品質門檻不符合
       ERROR：連線、逾時、HTTP 或回應驗證錯誤
       ABSTAIN / ERROR：在剩餘預算與隱私約束內按批准策略回退
```

- 保留既有 robot/LLM、辨識開關與非空工具等前置條件；沒有合格工具就不請求 Laya。
- **KEYWORD** 仍僅匹配關鍵詞；**MODEL** 使用模型結果；**HYBRID** 維持關鍵詞 OR 模型。模型否定不能阻止合法 HYBRID 關鍵詞命中；若要全域否決，屬於另需批准的行為變更。
- 通過准入的 `choice == none` 是 `NO_MATCH`，不是呼叫失敗；不確定的 `none` 是 `ABSTAIN`。不能把所有 `none` 都交給回退重判。
- 單個 choice 只有一個標籤，不能取代 `matchedTools`。Laya 多工具擬採用每個合格工具一個 `noul`，收集全部通過門檻的正例；只有所有候選都符合校準後的否定門檻才回傳 `NO_MATCH`，未決結果應棄權。超過 64 個 Laya 問題或候選超輸入預算時，不得悄悄刪除工具；在分批/篩選策略通過測試與批准前保留原路徑。其他適配器使用其支援的輸出保留相同業務多工具語義。
- 按 provider/model/任務分別標定門檻。Laya 包括 noul 正負門檻，以及 choice 的所選機率、前兩項差值與集中度；無原生機率的提供方需要獨立評測接納策略，不存在已批准的通用 `confidence >= 0.6` 規則。
- 模型結果不是授權。實際執行前仍驗證工具綁定、組織範圍、權限、參數、審批與呼叫次數限制；算術、計數及日期比較由程式完成。

## 5. 擬議設定與失敗處理

**下列設定尚未實作，寫進現有 properties 檔案不會生效。**

| 擬議設定鍵 | 建議預設值 | 含義 |
| --- | --- | --- |
| `bytedesk.ai.decision.enabled` | `false` | 僅明確開啟後執行 |
| `bytedesk.ai.decision.mode` | `shadow` | 先影子比對；`active` 需批准且通過品質門檻 |
| `bytedesk.ai.decision.provider` | `ollama` | POC 適配器；規劃選項包括 `dashscope`、`zhipuai` |
| `bytedesk.ai.decision.model` | `laya` | POC 模型；切換時使用對應提供方已批准的模型識別 |
| `bytedesk.ai.decision.base-url` | `http://127.0.0.1:11434` | 僅為 POC 位址；切換提供方須使用核實後的端點 |
| `bytedesk.ai.decision.credential-ref` | `unset` | 經組織授權的密鑰參照；需認證 API 必填，不內嵌 API Key |
| `bytedesk.ai.decision.timeout-ms` | `1500` | 新線上辨識鏈路總上限，包含回退 |
| `bytedesk.ai.decision.ollama.warmup-timeout-ms` | `60000` | 僅 Ollama 的背景預熱，絕不占用訪客請求 |
| `bytedesk.ai.decision.ollama.keep-alive` | `10m` | 僅 Ollama 的駐留請求；記憶體壓力下仍可能重新載入 |

以中立的 `decision` 前綴取代上一版僅面向 Laya 的提案；兩版均未實作，不宣稱存在執行設定遷移或相容別名。切換是明確設定操作，**不是自動跨提供方故障轉移**。啟用前同時驗證 provider、model、端點、密鑰參照、語言/任務能力、接納策略與批准的資料目的地。不支援的提供方、缺失憑據或設定不匹配必須明確報錯，不能偷偷選回 Laya，或將新密鑰傳送到舊提供方位址。

擬議後台選擇應在合適處複用已授權的供應商/憑據管理，但決策模型獨立於聊天模型。每個請求使用同一份設定快照；切換作用於後續請求，記錄 provider/model/版本，並可回滾到此前批准的設定。新模型必須通過評測與影子門檻才能接收 active 流量；切換已適配提供方不應要求改寫業務路由程式碼。

啟用後使用統一截止時間，同時受建議線上上限與 `RobotToolIntentContext.intentTimeoutMs` 的正值約束。選定提供方與回退共享剩餘時間，不能各用 1500ms，也不盲目重試失敗判斷。底層 HTTP 設定連線/讀取逾時，並在截止時取消未完成任務。關閉功能時維持原有行為。

Ollama 單獨預熱並檢查就緒；載入失敗或模型被驅逐時跳過可選決策路徑，不讓訪客等待 60 秒。預熱必須真正執行推論，單獨設定 `keep_alive` 不等於就緒檢查。上述 Ollama 專用欄位不得傳送到雲端 API，雲端另行檢查認證、配額與可用性。

透過型別化錯誤、去識別化 warn 日誌與指標明確暴露連線/驗證失敗，並區分延遲、逾時、棄權、有效否定與回退。不要記錄客戶原文，也不要把高基數識別碼作為指標標籤。影子執行需限制資源，不能多執行工具、改寫會話標籤、改變佇列或訪客結果。

包括影子與回退呼叫在內，state 僅能傳送到批准的目的地。要求資料不出域的部署，不能回退到外部 LLM；啟用前先確認本地模型、既有規則或人工流程。不要把 Ollama 直接暴露到公網。

已實作的診斷介面允許匿名本機測試，落實 debug 開關與輸入限制，不存取組織資源。後續若讀取組織資源，須明確增加認證與組織授權。業務接入不能以公開暴露此介面為前提。轉人工分數只提供建議，實際工作組選擇與佇列准入仍由既有業務負責。

## 6. 驗證計畫

擬涵蓋：三類答案、描述值可空的 criteria、空候選/未知候選、非法與越界數值、512-token 邊界、語言略過、無工具與多工具、KEYWORD/MODEL/HYBRID 回歸、有效 `none` 與棄權區別、HTTP 4xx/5xx、逾時與取消、本地回退限制、影子副作用隔離、預設關閉與回滾。

為每個適配器增加共享契約測試，並涵蓋 Ollama、`dashscope`、`zhipuai` 的設定切換：意圖/工具語義不變、各自輸入上限、機率欄位缺失、不支援的能力、缺失憑據、端點與密鑰配對、雲端 401/429、禁止未授權跨提供方回退、設定快照一致性與回滾。模擬適配器只能證明切換邏輯，不能證明真實提供方已支援；每個 API 適配器均須取得獨立的已批准型號聯調與品質證據，才能標記為可用。

將模擬協定測試與真實模型評測分開。固定模型摘要、Ollama 版本、硬體、量表及資料集版本；報告 macro-F1/各類召回率、工具匹配精確率/召回率、誤觸發率、自動化涵蓋率、回退率與冷/熱狀態端到端 p50/p95/p99。品質與涵蓋率同時報告，不能靠拒絕所有請求來宣稱成功。

與 Jev 對比時使用同一獲准資料集與流程，核實各供應商真實協定，再比較實測品質與執行總成本。介面風格相近不代表功能完全相同。

程式碼實作獲批後，使用 JDK 21，在倉庫根目錄執行：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -am -DskipTests install
./starter/mvnw -f pom.xml -pl modules/ai test
```

擬議的 `LayaClientTest` 建立之後再執行：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=LayaClientTest test
```

以上命令針對擬議業務整合及 `LayaClientTest`，不同於上文已經實作的診斷介面測試。待確認規劃位於 `docs/plans/2026-10-18-laya-intent-routing-plan.md`，不作為站點頁面發布。

## 參考

- [Laya 倉庫：檢查點、語言與 SDK 輸入限制](https://github.com/NandhaKishorM/laya)
- [Ollama Laya：API 協定與預設檢查點限制](https://ollama.com/library/laya)
- [Hugging Face 模型](https://huggingface.co/convaiinnovations/laya)與 [Demo](https://huggingface.co/spaces/convaiinnovations/laya-demo)
- [TypeSafe 介紹](https://docs.typesafe.ai/introduction)與 [Jev 快速開始](https://docs.typesafe.ai/introduction/quickstart)

公開硬體基準與校準數字是供應商特定條件下的結果，不是微語實測，也不是中文場景保證。不要向外部 Demo 傳送客戶私密資料。
