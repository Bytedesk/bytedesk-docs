---
sidebar_label: 自定义服务器与 APNs 推送对接
sidebar_position: 86
---

<!-- markdownlint-disable MD060 MD033 -->

# 自定义服务器与 iOS APNs 推送对接指南

本文档面向**企业系统管理员、IT 运维人员以及终端用户**，提供一套清晰、步骤化的完整操作指引。无需关注底层代码技术细节，即可顺畅完成企业私有化服务器接入、苹果 APNs 离线推送证书配置、手机端设备绑定以及消息推送全链路测试验证。

---

## 1. 概述与准备工作

### 1.1 什么是自定义服务器与 APNs 离线推送

- **自定义服务器**：微语支持企业私有化部署。通过设置自定义服务器，员工可以在微语 App 中直接连接公司内部或私有云服务器，实现数据在企业自主可控的基础设施内流转。
- **iOS APNs 离线推送**：当员工退出微语 App 或手机处于锁屏状态时，后台进程会被系统挂起。苹果 APNs（Apple Push Notification service）通道负责将新会话、新工单或紧急通知以横幅或声音的形式及时送达员工手机，确保工作协同不漏接。

### 1.2 准备清单

在开始对接前，请确认已备齐以下要素：

| 准备项 | 负责角色 | 说明 |
| --- | --- | --- |
| 企业自建服务器 | 系统管理员 / 运维 | 已安装并运行微语服务端，具备可访问的公网域名或局域网 IP（支持 HTTPS/WSS） |
| APNs 推送证书（.p12） | 系统管理员 / 运维 | 从 Apple Developer 开发者账号导出的包含私钥的 `.p12` 格式推送证书 |
| 证书密码（Password） | 系统管理员 / 运维 | 导出 `.p12` 证书时设定的保护密码（若未设置可留空） |
| 应用包名（Bundle ID） | 系统管理员 / 运维 | iOS 客户端的应用唯一标识（例如 `com.kefux.im`），必须与证书保持一致 |
| 手机端微语 App | 终端员工 | 已在 iPhone 或 iPad 上安装微语最新客户端 |

### 1.3 整体操作闭环

```text
[步骤一：自定义服务器配置]
       │
       ▼ 管理员在后台生成服务器二维码 / 员工手机扫码或手动填入
[步骤二：服务器设置 APNs 证书]
       │
       ▼ 管理员在后台上传 .p12 证书并设定环境（开发/生产）
[步骤三：移动端同步推送 Token]
       │
       ▼ 员工手机开启通知权限，登录后自动向服务器上报设备标识
[步骤四：测试推送与排错验收]
       │
       ▼ 管理员在后台点击“测试推送”，员工手机锁屏接收横幅通知
```

### 1.4 两种接入方式：官方 App 版 vs. 自有源码版

在开始操作前，请先根据企业实际情况确认您属于以下哪一种接入方式。**两种方式的证书获取途径与 Bundle ID 配置存在关键差异**：

#### 方式 A：使用微语官方 App Store 版客户端（大多数企业）

如果员工使用的是从苹果 App Store 下载的官方 [微语](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586) App：

- **为什么不能自己制作证书**：推送证书必须与 App 的 Bundle ID 绑定。官方 App 使用的是微语官方的苹果开发者账号与签名，企业无法（也不允许）用自己的开发者账号为该 Bundle ID 签发推送证书。
- **正确的对接流程**：
  1. 前往[微语官方网站](https://www.weiyuai.cn/admin) **申请自定义服务器**。
  2. 微语官方审核通过您的服务器信息后，**联系微语官方人员获取对应的 `.p12` 推送证书及证书密码**。
  3. 将获取到的证书上传至您的微语管理后台（见本文第 3 章）。
- **证书配置要点**：
  - **Bundle ID**：必须填写 `com.kefux.im`
  - **环境模式**：选择 **「生产环境」**（App Store 发布版必须使用生产环境）。
  - **状态**：必须设为 **「启用」**。

#### 方式 B：已获取移动端 weiyu 源码，自行编译发布（开发者路线）

如果企业已经拿到微语移动端 weiyu 的源码并计划自行打包分发：

- **无需申请自定义服务器**：直接修改源码中的服务器地址常量为您的私有化部署服务器地址，App 启动即默认连接企业服务器，无需员工再扫码配置。
- **证书自行制作**：使用贵司自己的 Apple 开发者账号创建与 App Bundle ID 匹配的推送证书，导出 `.p12` 后上传至管理后台即可。
- **环境模式**：按照第 3.3 节规则选择——Xcode 直连调试选「开发环境」，正式分发（企业签名/TestFlight/App Store）选「生产环境」。

| 对比项 | 方式 A：官方 App Store 版 | 方式 B：自有源码版 |
| --- | --- | --- |
| 证书来源 | 微语官方提供 | 企业自行制作 |
| 证书申请途径 | 官网申请自定义服务器，审核通过后联系官方获取 | Apple Developer 后台自行创建导出 |
| Bundle ID | 固定为 `com.kefux.im` | 以源码实际配置为准 |
| 环境模式 | 固定选择「生产环境」 | 按构建类型选择（见 3.3 节） |
| 员工连接服务器 | 扫码或手动填写服务器地址 | 源码内置，无需配置 |
| 是否需后台申请自定义服务器 | **是** | **否** |

---

## 2. 步骤一：自定义服务器配置与移动端连接

### 2.1 管理员在后台启用与生成服务器二维码

1. 登录[微语管理后台](https://www.weiyuai.cn/admin)。
2. 依次点击左侧导航栏：**「组织管理」->「组织」**。
3. 在组织信息或服务器配置区域，找到 **「自定义服务器」** 选项：
   - 点击 **「发起申请」** 按钮。
   - 在 **「服务器地址」** 中填入企业的对外服务域名或 IP（例如 `im.yourcompany.com`）。
4. 待微语官方管理员审核通过之后，刷新页面，点击 **「二维码」** 按钮，系统将自动生成包含企业服务器连接地址的专属二维码。

> 📷 **[截图占位 1-1]** 管理后台组织设置页中的自定义服务器配置区与二维码展示弹窗  

![admin_custom_server_create](/img/development/apns/admin_custom_server_create.png)

![admin_custom_server_qr](/img/development/apns/admin_custom_server_qr.png)

### 2.2 手机端扫码快速连接服务器

1. 在 iPhone 上打开微语客户端。
2. 处于未登录的登录页面时，点击右上角或底部的 **「自定义服务器」** 或扫码图标。
3. 允许微语使用相机权限，对准管理后台屏幕上的 **专属服务器二维码** 进行扫描。
4. 扫描完成后，客户端将自动填充服务器域名与端口，界面弹出 **「确认连接此服务器」** 提示。
5. 点击 **「确认并返回登录」**，返回登录页面，输入企业分配给您的工号/账号及密码即可登录。

> 📷 **[截图占位 1-2]** 移动端登录页面扫码入口及扫码确认连接页面  

import mobile_scan_connect from '/img/development/apns/mobile_scan_connect.png';
import mobile_scan_server from '/img/development/apns/mobile_scan_server.png';

<img src={mobile_scan_connect} alt="mobile_scan_connect" width="360" />
<img src={mobile_scan_server} alt="mobile_scan_server" width="360" />

### 2.3 手机端手动添加服务器地址（备用方式）

若由于无电脑屏幕、异地办公或摄像头不可用等原因无法扫码：

1. 在首页点击 扫一扫，点击扫一扫页面右上角编辑按钮，进入「服务器配置」界面。
2. 逐项输入管理员提供的连接参数：
   - **服务器域名/IP**：例如 `im.yourcompany.com` 或 `192.168.1.100`。
     :::info 只需填写域名，无需带 https:// 前缀
     - 域名（如 `im.yourcompany.com`）自动使用 **HTTPS/WSS** 加密连接；
     - 内网 IP（如 `192.168.1.100`）自动使用 **HTTP/WS** 并附加默认端口（API `9003`、WebSocket `9885`）；
     - 若不小心粘贴了 `http://` 或 `https://` 前缀，输入框会**自动去除**，无需手动删除。
     :::
   - **端口**：默认通常为标准 HTTPS 端口 `443` 或微语默认服务端口 `9003`（域名无需填端口；内网 IP 会自动补默认端口，仅在使用非默认端口时才需要手动填写）。
3. 点击 **「确认并返回登录」**，测试通过后返回登录页面即可正常登录。

> 📷 **[截图占位 1-3]** 移动端手动输入服务器地址表单页面  

import mobile_scan_server_scan from '/img/development/apns/mobile_scan_server_scan.png';
import mobile_scan_server_add from '/img/development/apns/mobile_scan_server_add.png';

<img src={mobile_scan_connect} alt="mobile_scan_connect" width="260" />
<img src={mobile_scan_server_scan} alt="mobile_scan_server_scan" width="260" />
<img src={mobile_scan_server_add} alt="mobile_scan_server_add" width="260" />

### 2.4 多服务器切换与一键恢复默认官方服务器

微语客户端贴心支持**保存多条服务器历史记录**，方便技术支持或跨部门员工在不同环境间无缝切换：

- **切换不同服务器**：在「服务器列表」中，点击任一已保存的服务器即可快速切换为当前活动服务器。
- **一键恢复默认**：若测试完成需要切回官方云服务，只需在列表中点击 **「默认服务器」**，即可瞬间重置为官方云端节点。

> 📷 **[截图占位 1-4]** 移动端多服务器历史列表及一键恢复默认按钮  

import mobile_scan_server_ui from '/img/development/apns/mobile_scan_server_ui.png';
import mobile_scan_server_list from '/img/development/apns/mobile_scan_server_list.png';

<img src={mobile_scan_server_ui} alt="mobile_scan_server_ui" width="260" />
<img src={mobile_scan_server_list} alt="mobile_scan_server_list" width="260" />
<img src={mobile_scan_server_add} alt="mobile_scan_server_add" width="260" />

---

## 3. 步骤二：管理后台配置 iOS APNs 推送证书

### 3.1 证书基本概念说明

- **.p12 证书文件**：包含企业向苹果申请的推送权限私钥，是服务端代表您的 App 与苹果推送服务器建立加密可信握手的唯一通行凭证。
- **Bundle ID（应用识别码）**：与您的 iOS App 安装包完全匹配的唯一标识（大小写敏感）。
- **证书密码**：在 Mac 的「钥匙串访问」中导出该 `.p12` 文件时用户自行设置的保护口令。

### 3.2 在微语管理后台上传 APNs 证书

1. 使用超级管理员账号登录微语管理后台。
2. 依次点击左侧导航栏：**「超级管理」->「推送」->「APNS 证书」**。
3. 点击页面右上角的 **「新增证书」** 按钮，展开配置抽屉：
   - **证书名称**：输入便于识别的名称，例如 `微语 iOS 生产推送证书-2026`。
   - **Bundle ID**：输入 App 对应的包名（例如 `com.kefux.im`）。
   - **证书文件（p12）**：点击上传本地保存的 `.p12` 证书文件。
   - **证书密码**：输入导出证书时设置的密码（若未加密则留空）。
   - **环境模式**：选择是 **「开发环境」** 还是 **「生产环境」**（判定方法见下文 3.3 节）。
   - **状态**：勾选 **「启用」**。
4. 确认信息无误后，点击底部的 **「保存」**。

> 📷 **[截图占位 2-1]** 管理后台 APNs 证书列表及新增证书抽屉表单  

![super_apns_p12](/img/development/apns/super_apns_p12.png)

![super_apns_p12_create](/img/development/apns/super_apns_p12_create.png)

### 3.3 开发环境（Sandbox）与生产环境（Production）选择规则

:::warning 环境选错将导致推送被苹果服务器静默丢弃
苹果对推送通道的环境有着极为严格的区分。请严格按照以下标准进行配置：

- **开发环境（Sandbox / 沙盒）**：仅适用于开发技术人员通过 Mac 电脑使用 Xcode 直接编译安装到测试手机上的 Debug 版本。
- **生产环境（Production）**：**所有正式提供给员工使用的版本**（包括 App Store 商店下载、苹果官方 TestFlight 测试版、企业签名的内测发布包）**必须全部选择生产环境**！
:::

---

## 4. 步骤三：移动端开启通知与同步推送 Token

### 4.1 手机端系统通知权限授予

只有在员工手机授予了系统级通知权限后，推送消息才能被正常呈现。

1. **首次打开授权**：新安装并打开微语 App 时，系统会弹出系统对话框：**“微语”想要给您发送通知**，请务必点击 **「允许」**。
2. **未授权补救指引**：
   - 打开 iPhone 的 **「设置」**。
   - 向下滚动找到并点击 **「微语」**（或前往「设置」->「通知」->「微语」）。
   - 开启 **「允许通知」** 开关。
   - 勾选提醒位置：**「锁定屏幕」**、**「通知中心」**、**「横幅」** 全部点亮，横幅样式推荐设为 **「持续」**。
   - 开启 **「声音」** 与 **「标记」**（角标）。

> 📷 **[截图占位 3-1]** iPhone 系统授权弹窗及手机系统设置中通知开关配置界面  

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

> 长按上述第三幅中：消息通知，进入调试页面

import mobile_ios_notification_debug from '/img/development/apns/mobile_ios_notification_debug.png';

<img src={mobile_ios_notification_debug} alt="mobile_ios_notification_debug" width="260" />

### 4.2 登录后设备 Token 自动同步机制

员工在手机上输入账号密码成功登录后：

1. 微语 iOS App 会在后台默默向苹果官方推送服务请求本台手机的唯一推送凭证（Device Token）。
2. App 自动调用后台接口，将当前登录员工账号与该设备 Token 进行绑定注册。
3. **整个过程全自动进行，普通员工无需进行任何繁琐的手工配置**。

### 4.3 管理员在后台核对设备在线绑定记录

管理员可以在后台验证员工设备是否已顺利上报绑定：

1. 登录微语管理后台。
2. 进入 **「超级管理」->「推送」->「APNS Token」**。
3. 在设备列表中，可以根据员工账号、时间搜索：
   - 核对 **「设备平台」** 是否为 `iOS`。
   - 查看 **「绑定账号」** 与 **「设备标识」** 是否正常展示。
   - 记录存在即说明该员工手机已成功与推送系统握手就绪。

> 📷 **[截图占位 3-2]** 管理后台设备绑定列表中的 iOS 设备对账记录展示  

![super_push_token](/img/development/apns/super_push_token.png)

---

## 5. 步骤四：发起测试推送与实机验证

### 5.1 管理后台发起单设备测试推送

为验证从服务端到苹果服务器、再到员工手机的整个通道是否畅通，系统提供了便利的在线调试测试功能：

1. 在管理后台 **「超级管理」->「推送」->「APNS Token」** 列表中。
2. 找到需要测试的目标员工或测试机对应的记录行。
3. 点击右侧操作栏的 **「测试推送」** 按钮。
4. 在弹出的「测试推送」对话框中：
   - **推送标题**：输入测试标题（例如 `微语离线测试提醒`）。
   - **推送内容**：输入测试内容（例如 `这是一条来自微语管理后台的即时测试通知，请查收！`）。
5. 点击 **「发送」**。

> 📷 **[截图占位 4-1]** 管理后台设备绑定操作栏“测试推送”按钮及弹出的测试表单  

![super_push_token_push](/img/development/apns/super_push_token_push.png)

### 5.2 手机端接收验证

1. **测试前准备**：请将目标 iPhone 手机按电源键 **锁屏**，或将微语 App 退到手机后台。
2. **观察通知到达**：
   - 发送后 1~3 秒内，手机屏幕点亮并伴随提示音，顶部弹出横幅提醒。
   - 横幅显示在后台填写的标题与内容。
3. **点击交互**：点击该横幅通知，系统自动拉起微语 App，并顺畅进入工作主界面。

> 📷 **[截图占位 4-2]** iPhone 手机锁屏状态下接收到的测试推送横幅通知效果实拍  

import super_push_token_ios from '/img/development/apns/super_push_token_ios.png';

<img src={super_push_token_ios} alt="super_push_token_ios" width="260" />

### 5.3 查看推送历史与状态

管理员可在后台追溯每次推送的底层执行状态：

1. 进入 **「超级管理」->「推送」->「APNS Push」**。
2. 查看对应的测试记录，确认 **「推送状态」** 显示为 `SUCCESS`（成功）。
3. 如遇异常，可展开详情查看苹果返回的诊断提示。

> 📷 **[截图占位 4-3]** 超级管理后台「APNs 推送」记录表格展示发送状态和时间  

![super_push_token_history](/img/development/apns/super_push_token_history.png)

---

## 6. 常见问题与排错手册（运维速查）

| 常见现象 | 可能原因 | 排查与解决方法 |
| --- | --- | --- |
| 扫码后提示“无法连接服务器”或请求超时 | 1. 填写的域名解析未生效<br />2. 手机网络无法访问内网 IP<br />3. 防火墙拦截了服务端口 | 1. 确认手机处于公司同一局域网（Wi-Fi），或域名已做公网解析。<br />2. 检查微语服务器对应端口（默认 `9003`、`443`）是否在路由器/安全组对外放通。<br />3. 使用手机 Safari 浏览器直接打开该域名，确认能否显示登录页。 |
| 后台测试推送成功，但手机完全没有通知提示 | 1. 手机系统通知权限未开启<br />2. 手机开启了“勿扰模式”或“专注模式”<br />3. App 正在前台展示中 | 1. 前往手机「设置」->「微语」->「通知」，确认「允许通知」和「锁定屏幕」已全部打开。<br />2. 检查 iPhone 控制中心是否开启了勿扰模式或睡眠专注模式。<br />3. 推送主要用于离线/后台提醒，测试时请将 App 切入后台或按下电源键锁屏。 |
| 后台点击测试推送报错 `BadDeviceToken` | 1. 证书环境与客户端版本不匹配<br />2. App 被卸载重装后设备 Token 变动但尚未重新登录 | 1. 重点检查：正式打包的 App 必须配置**生产环境**证书，沙盒（开发）证书无法向生产 App 发送推送。<br />2. 打开手机 App 重新登录一次，使最新的设备 Token 刷新上报至后台。 |
| 后台提示证书密码错误或证书已过期 | 1. 上传时输入的密码有误<br />2. 苹果推送证书有效期（通常为 1 年）已满 | 1. 重新核对导出 `.p12` 时的保护密码。<br />2. 登录 Apple Developer 官网检查证书到期时间，重新生成并导出 `.p12`，在微语后台上传更新。 |
| 员工换新手机或多设备登录，收不到通知 | 设备绑定记录对应了旧手机的 Token | 员工在新手机上登录后，客户端会自动上报新的设备 Token。管理员可在后台「设备绑定」列表中核对该账号对应的最新设备记录。 |

## 参考链接

- [微语管理后台](https://www.weiyuai.cn/admin)
- [下载微语iOSApp](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586)
- [下载微语AndroidApp](https://www.weiyuai.cn/download/weiyu-android.apk)
