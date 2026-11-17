---
sidebar_label: Laya 意图识别与路由
sidebar_position: 87
---

# Laya 意图识别与路由

**状态：业务集成方案待确认；诊断接口已实现。** 微语提供匿名 `GET /ollama/laya?message=...` 和 `POST /ollama/laya` 用于本地协议测试，但共享决策适配器、决策配置绑定和业务路由仍为提案。诊断接口已对接本机 Ollama 0.40.3 的 `laya:latest` 完成测试；这仅验证连通性与响应结构，不代表分类质量或生产可用性验收。

**Laya 是首个适配选项，不是供应商锁定。** 决策层规划支持通过配置选择 provider/model，包括阿里云（`dashscope`）和智谱（`zhipuai`）的 API 适配。已有供应商注册不代表其专用决策适配已经存在。

## 1. 模型选择与语言准入

[Laya](https://github.com/NandhaKishorM/laya) 是 Convai Innovations 发布的非自回归决策模型家族，输出有限范围内的强类型判断，而非聊天回复。权重开放不代表分类不会出错。

| 检查点 | 架构 / 参数量 | 官方输入预算 | 语言与可用方式 |
| --- | --- | --- | --- |
| `laya` | ModernBERT-large / 421M | 每问题 512 tokens，包含指令、选项描述和 state | 仅英文；[Ollama 默认模型](https://ollama.com/library/laya) |
| `laya-multilingual` | mmBERT-base / 322M | 默认 1024；项目 SDK 文档支持显式 `max_len` 至 8192 | 100+ 语言；独立检查点，不包含在 Ollama `laya` 中 |
| `laya-typed-decisions` | ModernBERT-large / 421M | 1024 | 独立 typed-decisions 工作流，不包含在 Ollama `laya` 中 |

先开展**仅英文的协议概念验证（POC）**。中文、繁体中文、中英混合及语言不确定的流量保留既有链路。写双语选项不会让英文模型自动具备多语言能力。独立多语言服务需要另行确认协议、部署与质量评估，不能只改 Ollama 的 `model` 字段就视为支持。

上述英文准入仅针对默认 Laya 适配器，不是所有提供方的共同限制。中文也可选择通过独立能力验证和质量验收的阿里云、智谱等 API 模型；每个 provider/model 分别声明支持的任务、语言、输入上限及评估依据字段。

默认模型会截断过长输入。应限制每个问题的完整输入，而不是只统计消息字符；采用对应检查点的 tokenizer 或经过验证的等价实现。保留关键否定与近期上下文，不得静默截断长会话或丢弃候选工具：无法满足预算时应弃权，并按已确认策略回退。

## 2. 直接调用 Ollama API

前置条件：按模型页要求运行 Ollama **0.40.0 或更新版本**，并下载模型：

```bash
ollama pull laya
```

决策推理使用 `POST /v1/systemone`，不是 `/api/chat` 或 `/api/generate`。现有 Spring AI `OllamaChatModel` 和 Ollama4j 聊天调用不提供这个决策接口。模型页当前建议通过 HTTP 或指向 Ollama 的 TypeSafe SDK 推理；这不影响用 `ollama pull` 下载模型。

| 请求字段 | 形状与限制 |
| --- | --- |
| `model` | `laya` |
| `state` | 字符串、JSON 对象或数组 |
| `questions` | 1–64 个命名问题；按问题名关联答案，不依赖对象顺序 |
| `keep_alive` | 可选驻留时长，如 `10m`；不是超时，也不保证已经预热 |

| 问题类型 | `criteria` | 答案 |
| --- | --- | --- |
| `choice` | 2–26 个选项到描述的映射；单个描述值可为 `null`，如 `{"billing": null, "other": null}` | `choice`、`probabilities`、`confidence` |
| `noul` | 可选的 `"true"`、`"false"` 描述映射 | `noul`：为真的概率；没有 `confidence` 字段 |
| `score` | 2–26 个等级描述的数组，从低到高、从 0 编号 | `score`、`legend`、`probabilities`、`confidence` |

单个 choice 建议约 20 个选项以内，按需加入明确的 `other` 或 `none`。官方没有把整个 `choice.criteria` 定义为可空。`score` 是概率加权等级，可为小数，不是概率，也不是自动生效的业务优先级。`confidence` 表示分布集中度，**不是答案正确率**；即使是模型输出的概率，也需要在目标业务上验证与校准。

### 请求示例

各语言版指南有意保留英文输入。此示例覆盖三类判断，不代表已经实现转人工或紧急度路由。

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

60 秒上限仅用于可能包含模型加载的手工 POC，**不是线上访客请求的预算**。

### 示意响应，不是实测结果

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

必须校验答案名、类型、候选成员、数值有限性、概率范围及概率和（允许有文档约定的浮点误差），并核对 score 等级与提交的量表一致。缺字段或格式错误不能伪装成成功的 `other`、`none` 或零分。可选的 usage 元数据不参与路由判定。

### 微语诊断接口（已实现）

`SpringAIOllamaChatController` 提供匿名 **`GET /ollama/laya?message=...`** 和 **`POST /ollama/laya`**，与既有 `/ollama` 访问策略一致，不需要登录或授权头。仅在可信本地诊断环境启用，生产环境保持 debug 关闭。服务端所需配置：

```properties
bytedesk.debug=true
spring.ai.ollama.chat.enabled=true
spring.ai.ollama.base-url=http://127.0.0.1:11434
```

控制器沿用现有 chat-enabled 条件，需确认当前生效的 profile 已启用。普通聊天模型配置保持独立，不要将聊天模型改成 `laya`。

通过 GET 查询参数测试，自动进行 URL 编码：

```bash
curl --get --fail-with-body --connect-timeout 3 --max-time 65 \
  http://localhost:9003/ollama/laya \
  --data-urlencode 'message=We were billed twice. Please refund the duplicate. I need a human agent today.'
```

仍支持 POST JSON 请求：

```bash
curl --fail-with-body --connect-timeout 3 --max-time 65 \
  http://localhost:9003/ollama/laya \
  -H 'Content-Type: application/json' \
  -d '{"message":"We were billed twice. Please refund the duplicate. I need a human agent today."}'
```

- GET 必须提供 `message` 查询参数，POST 则在 JSON 请求中提供；两者均要求非空白消息，Java `String.length()` 不超过 1000。请使用简短的英文虚构样例：GET 查询串可能进入浏览器历史、代理日志和访问日志，不要传入客户数据或秘密。字符上限不等于通过 tokenizer 校验完整的 512-token 预算，不可作为生产输入保护。
- 服务端固定模型 `laya`、`keep_alive=10m` 及三道问题：`intention`（`choice`：consult/complaint/suggestion/other）、`need_agent`（`noul`）、`urgency`（`score`：0–2）。调用方不能选择目的地址、模型或量表。
- HTTP 请求使用服务端配置的 Ollama 地址和 `/v1/systemone`；连接超时 3 秒，读取超时 60 秒。诊断时限用于容纳模型加载，不替代拟议线上路由预算。
- 成功返回 `JsonResult`，`code: 200`，`data` 保留原生决策响应及可用的 usage 元数据，不为 `noul` 伪造 confidence。接口校验必需答案类型、候选成员、置信度/概率值范围及有限分数；完整分布和量表校验仍属于拟议业务适配器。
- 无效输入返回 HTTP 400；debug 关闭时返回 HTTP 403，禁止推理。控制器未启用时该路由不存在。上游 HTTP 错误、空/无效决策响应及不可解析 JSON 返回 HTTP 502；连接失败/读取超时返回 HTTP 503，不向调用方泄露上游错误正文。GET 和 POST 均通过 `POST /v1/systemone` 调用 Ollama。
- 此接口不持久化分类、不匹配工具、不转人工、不修改队列，也未实现多提供方切换。

执行不依赖真实模型的控制器测试：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=SpringAIOllamaChatControllerTest test
```

真实模型冒烟测试需显式启用，仅向本机回环地址发送固定的英文虚构消息。确认本地 Ollama 已运行并安装 `laya` 后执行：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=SpringAIOllamaChatControllerTest -Dbytedesk.test.laya.live=true test
```

验证结果：启用 live 标记后 28 项测试全部通过，包含匿名 GET/POST、两种方法的输入校验与 debug 限制，以及 MockMvc 经控制器调用本机已安装模型。方法安全拦截器启用时的匿名访问也已单独验证。未声称完成完整应用启动或部署后的端到端测试。

## 3. 既有代码与集成边界

下列路径相对于仓库根目录，描述的是已有锚点，而非新增接口。

| 既有位置 | 已核实行为与设计约束 |
| --- | --- |
| `modules/ai/.../service/IntentRecognitionHelper.java` | 工具意图模型路径使用结构化回调和 `BeanOutputConverter`，不是通用会话分类入口 |
| `modules/ai/.../service/IntentRecognitionResult.java` | 包含 `shouldCallTool`、**列表** `matchedTools` 和 `reason`；保留多工具语义 |
| `modules/ai/.../robot_tool/RobotToolsSettingsEntity.java` | 意图识别默认关闭；`intentTimeoutMs` 默认 1500 |
| `modules/ai/.../robot_tool/RobotToolIntentResolver.java` | 社区版 SPI；无实现时由调用方使用空上下文，不得让社区模块依赖企业工具实体 |
| `modules/core/.../thread/enums/ThreadIntentionTypeEnum.java` | `CONSULT`、`COMPLAINT`、`SUGGESTION`、`OTHER`；有枚举不等于有完整自动分类链路 |
| `modules/ai/src/main/resources/ai/providers.json` 与 `ai/models.json` | 已有 Ollama provider；决策模型不得混入 TEXT 聊天模型选择 |

缩写 Java 路径中的 `...`，在对应模块分别展开为 `src/main/java/com/bytedesk/ai` 或 `src/main/java/com/bytedesk/core`。

知识库 `IntentionDetectionServiceImpl` 的实现已被注释。启用会话标签或队列路由之前，必须找到并测试真实触发点、持久化位置、组织隔离与下游消费方。仅将通过校验的 `consult/complaint/suggestion/other` 按白名单映射至枚举；异常响应不是合法的 `OTHER`。

## 4. 拟议适配器与路由语义

在 `modules/ai` 内使用精简、供应商无关的 `DecisionModelClient` 契约，由决策配置选择适配器，不在意图识别中写死 `LayaClient`。业务 `DecisionRequest` 携带任务、受限 state、合法类别/工具及截止时间；`DecisionResult` 携带归一化状态、命中类别/工具或分数、provider/model 标识，以及可选且说明语义的评估依据。Laya 专用问题 DTO 保留在其适配器内；基于 `RestClient` 的 `LayaClient` 可直接实现契约，不额外堆叠包装层。

| 拟议适配器 | 协议边界 | 接入状态 |
| --- | --- | --- |
| Ollama / Laya | 上文的原生 `/v1/systemone` | 已有诊断接口；共享业务适配器待实施 |
| 阿里云 / `dashscope` | 核实选定模型/服务 API，适配原生决策或经校验的结构化输出 | 规划 API 接入，具体型号与端点待确认 |
| 智谱 / `zhipuai` | 核实选定模型/服务 API，适配原生决策或经校验的结构化输出 | 规划 API 接入，具体型号与端点待确认 |
| Jev 或其他提供方 | 各自核实后的 API 与能力声明 | 扩展候选，不要求首期完成 |

该表不宣称阿里云、智谱提供 `/v1/systemone` 或 Laya 等价专用模型。已有客户端能力合适时应复用，但须区分**原生决策推理**与**聊天模型结构化分类**。业务契约不强制所有提供方实现 Laya 三种原语，不支持的任务应明确拒绝。原生概率或置信度缺失时保持缺失，不填零、不编造；模型生成的自报“置信度”不得当作校准概率或直接套用 Laya 阈值。

Laya 适配器内部，choice 使用允许描述值为空的 `Map<String, String>`，score 使用 `List<String>`，noul 使用可选 true/false 描述映射；结构化 state 使用有边界的 JSON 表示，避免整个服务透传未经校验的 `Object`。Laya 的 512-token、64 问题限制不能作为所有提供方的统一限制。

拟议流程：

```text
既有意图前置检查 + 配置选定 provider/model 的能力准入
  -> 关闭或不满足准入：保持既有路径
  -> shadow：仅既有路径控制业务；选定提供方无副作用地进行比对
  -> 经批准的 active：选定适配器 -> 校验 -> 按提供方/模型/任务评测的门槛
       MATCH：将合法模型命中交给原有匹配模式处理
       NO_MATCH：有效的模型否定结果，不重新调用 LLM 推翻它
       ABSTAIN：不支持、歧义、输入超限或质量门槛不满足
       ERROR：连接、超时、HTTP 或响应校验错误
       ABSTAIN / ERROR：在剩余预算和隐私约束内按批准策略回退
```

- 保留既有 robot/LLM、识别开关和非空工具等前置条件；没有合格工具就不请求 Laya。
- **KEYWORD** 仍仅匹配关键词；**MODEL** 使用模型结果；**HYBRID** 保持关键词 OR 模型。模型否定不能阻止合法 HYBRID 关键词命中；若要全局否决，属于另需批准的行为变更。
- 通过准入的 `choice == none` 是 `NO_MATCH`，不是调用失败；不确定的 `none` 是 `ABSTAIN`。不能把所有 `none` 都交给回退重判。
- 单个 choice 只有一个标签，不能替代 `matchedTools`。Laya 多工具拟采用每个合格工具一个 `noul`，收集全部通过门槛的正例；只有所有候选都满足校准后的否定门槛才返回 `NO_MATCH`，未决结果应弃权。超过 64 个 Laya 问题或候选超输入预算时，不得悄悄删除工具；在分批/筛选策略通过测试和批准前保留原路径。其他适配器使用其支持的输出保留相同业务多工具语义。
- 按 provider/model/任务分别标定门槛。Laya 包括 noul 正负门槛，以及 choice 的所选概率、前两项差值和集中度；无原生概率的提供方需要独立评测接纳策略，不存在已批准的通用 `confidence >= 0.6` 规则。
- 模型结果不是授权。实际执行前仍校验工具绑定、组织范围、权限、参数、审批和调用次数限制；算术、计数及日期比较由程序完成。

## 5. 拟议配置与失败处理

**下列配置尚未实现，写进现有 properties 文件不会生效。**

| 拟议配置键 | 建议默认值 | 含义 |
| --- | --- | --- |
| `bytedesk.ai.decision.enabled` | `false` | 仅显式开启后运行 |
| `bytedesk.ai.decision.mode` | `shadow` | 先影子比对；`active` 需批准且通过质量门槛 |
| `bytedesk.ai.decision.provider` | `ollama` | POC 适配器；规划选项包括 `dashscope`、`zhipuai` |
| `bytedesk.ai.decision.model` | `laya` | POC 模型；切换时使用对应提供方已批准的模型标识 |
| `bytedesk.ai.decision.base-url` | `http://127.0.0.1:11434` | 仅为 POC 地址；切换提供方须使用核实后的端点 |
| `bytedesk.ai.decision.credential-ref` | `unset` | 经组织授权的密钥引用；需认证 API 必填，不内联 API Key |
| `bytedesk.ai.decision.timeout-ms` | `1500` | 新线上识别链路总上限，包含回退 |
| `bytedesk.ai.decision.ollama.warmup-timeout-ms` | `60000` | 仅 Ollama 的后台预热，绝不占用访客请求 |
| `bytedesk.ai.decision.ollama.keep-alive` | `10m` | 仅 Ollama 的驻留请求；内存压力下仍可能重新加载 |

以中立的 `decision` 前缀替代上一版仅面向 Laya 的提案；两版均未实现，不声称存在运行配置迁移或兼容别名。切换是显式配置操作，**不是自动跨提供方故障转移**。激活前同时验证 provider、model、端点、密钥引用、语言/任务能力、接纳策略和批准的数据目的地。不支持的提供方、缺失凭据或配置不匹配必须明确报错，不能偷偷选回 Laya，或将新密钥发送到旧提供方地址。

拟议后台选择应在合适处复用已授权的供应商/凭据管理，但决策模型独立于聊天模型。每个请求使用同一份配置快照；切换作用于后续请求，记录 provider/model/版本，并可回滚到此前批准的配置。新模型必须通过评测与影子门槛才能接收 active 流量；切换已适配提供方不应要求改写业务路由代码。

启用后使用统一截止时间，同时受建议线上上限与 `RobotToolIntentContext.intentTimeoutMs` 的正值约束。选定提供方与回退共享剩余时间，不能各用 1500ms，也不盲目重试失败判断。底层 HTTP 设置连接/读取超时，并在截止时取消未完成任务。关闭功能时保持原有行为。

Ollama 单独预热并检查就绪；加载失败或模型被驱逐时跳过可选决策路径，不让访客等待 60 秒。预热必须真正执行推理，单独设置 `keep_alive` 不等于就绪检查。上述 Ollama 专用字段不得发送到云 API，云端另行检查认证、配额和可用性。

通过类型化错误、脱敏 warn 日志和指标显式暴露连接/校验失败，并区分延迟、超时、弃权、有效否定和回退。不要记录客户原文，也不要把高基数标识作为指标标签。影子运行需限制资源，不能多执行工具、改写会话标签、改变队列或访客结果。

包括影子与回退调用在内，state 仅能发送到批准的目的地。要求数据不出域的部署，不能回退到外部 LLM；激活前先确认本地模型、既有规则或人工流程。不要把 Ollama 直接暴露到公网。

已实现的诊断接口允许匿名本地测试，落实 debug 开关和输入限制，不访问组织资源。后续若读取组织资源，须明确增加认证与组织授权。业务接入不能以公开暴露此接口为前提。转人工分数只提供建议，实际工作组选择和队列准入仍由既有业务负责。

## 6. 验证计划

拟覆盖：三类答案、描述值可空的 criteria、空候选/未知候选、非法及越界数值、512-token 边界、语言绕过、无工具与多工具、KEYWORD/MODEL/HYBRID 回归、有效 `none` 与弃权区别、HTTP 4xx/5xx、超时和取消、本地回退限制、影子副作用隔离、默认关闭与回滚。

为每个适配器增加共享契约测试，并覆盖 Ollama、`dashscope`、`zhipuai` 的配置切换：意图/工具语义不变、各自输入上限、概率字段缺失、不支持的能力、缺失凭据、端点与密钥配对、云端 401/429、禁止未授权跨提供方回退、配置快照一致性与回滚。模拟适配器只能证明切换逻辑，不能证明真实提供方已支持；每个 API 适配器均须取得独立的已批准型号联调与质量证据，才能标记为可用。

将模拟协议测试与真实模型评测分开。固定模型摘要、Ollama 版本、硬件、量表及数据集版本；报告 macro-F1/各类召回率、工具匹配精确率/召回率、误触发率、自动化覆盖率、回退率和冷/热状态端到端 p50/p95/p99。质量与覆盖率同时报告，不能靠拒绝所有请求来宣称成功。

与 Jev 对比时使用同一获准数据集和流程，核实各供应商真实协议，再比较实测质量和运行总成本。接口风格相近不代表功能完全相同。

代码实施获批后，使用 JDK 21，在仓库根目录执行：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -am -DskipTests install
./starter/mvnw -f pom.xml -pl modules/ai test
```

拟议的 `LayaClientTest` 创建之后再运行：

```bash
./starter/mvnw -f pom.xml -pl modules/ai -Dtest=LayaClientTest test
```

以上命令针对拟议业务集成及 `LayaClientTest`，不同于上文已经实现的诊断接口测试。待确认规划位于 `docs/plans/2026-10-18-laya-intent-routing-plan.md`，不作为站点页面发布。

## 参考

- [Laya 仓库：检查点、语言与 SDK 输入限制](https://github.com/NandhaKishorM/laya)
- [Ollama Laya：API 协议与默认检查点限制](https://ollama.com/library/laya)
- [Hugging Face 模型](https://huggingface.co/convaiinnovations/laya)与 [Demo](https://huggingface.co/spaces/convaiinnovations/laya-demo)
- [TypeSafe 介绍](https://docs.typesafe.ai/introduction)与 [Jev 快速开始](https://docs.typesafe.ai/introduction/quickstart)

公开硬件基准和校准数字是供应商特定条件下的结果，不是微语实测，也不是中文场景保证。不要向外部 Demo 发送客户私密数据。
