---
sidebar_label: 自定义服务器
sidebar_position: 86.1
---

<!-- markdownlint-disable MD060 MD033 -->

# 自定义服务器配置指南

本文档面向**企业系统管理员、IT 运维人员以及终端员工**，介绍如何将微语 App 连接到企业私有化部署的服务器。内容覆盖服务器申请、二维码生成、手机扫码或手动配置等完整操作步骤，无需关注底层代码技术细节。

> 如需一并配置 iOS APNs 离线推送，请参阅 [自定义服务器与 APNs 推送对接](./custom_server_apns_push.md) 或 [iOS APNs 离线推送](./apns_push.md)。

---

## 1. 概述与准备工作

### 1.1 什么是自定义服务器

微语支持企业私有化部署。通过设置自定义服务器，员工可以在微语 App 中直接连接公司内部或私有云服务器，实现数据在企业自主可控的基础设施内流转。

### 1.2 准备清单

在开始配置前，请确认已备齐以下要素：

| 准备项 | 负责角色 | 说明 |
| --- | --- | --- |
| 企业自建服务器 | 系统管理员 / 运维 | 已安装并运行微语服务端，具备可访问的公网域名或局域网 IP（支持 HTTPS/WSS） |
| 管理后台管理员账号 | 系统管理员 | 具备组织管理权限，可发起自定义服务器申请并生成二维码 |
| 手机端微语 App | 终端员工 | 已在 iPhone 或 Android 手机上安装微语最新客户端 |

### 1.3 整体操作流程

```text
[步骤一：管理员发起申请]
       │
       ▼ 在管理后台「自定义服务器」中填写服务器地址并提交
[步骤二：审核通过生成二维码]
       │
       ▼ 管理员将专属二维码分发给员工，或告知服务器地址
[步骤三：员工手机扫码或手动填入]
       │
       ▼ 客户端确认连接后自动返回登录页面
[步骤四：账号密码登录，开始使用]
```

### 1.4 两种接入方式：官方 App 版 vs. 自有源码版

在开始操作前，请先根据企业实际情况确认您属于以下哪一种接入方式：

- **方式 A：使用微语官方 App Store 版客户端（大多数企业）**：需要先在管理后台**申请自定义服务器**，待微语官方审核通过后生成二维码，员工扫码或手动填写服务器地址即可连接。
- **方式 B：已获取移动端 weiyu 源码，自行编译发布（开发者路线）**：直接修改源码中的服务器地址常量为您的私有化部署服务器地址，App 启动即默认连接企业服务器，**无需申请自定义服务器**，员工也无需扫码配置。

| 对比项 | 方式 A：官方 App Store 版 | 方式 B：自有源码版 |
| --- | --- | --- |
| 员工连接服务器 | 扫码或手动填写服务器地址 | 源码内置，无需配置 |
| 是否需后台申请自定义服务器 | **是** | **否** |

---

## 2. 管理员在后台启用与生成服务器二维码

1. 登录[微语管理后台](https://www.weiyuai.cn/admin)。
2. 依次点击左侧导航栏：**「组织管理」->「组织」**。
3. 在组织信息或服务器配置区域，找到 **「自定义服务器」** 选项：
   - 点击 **「发起申请」** 按钮。
   - 在 **「服务器地址」** 中填入企业的对外服务域名或 IP（例如 `im.yourcompany.com`）。
4. 待微语官方管理员审核通过之后，刷新页面，点击 **「二维码」** 按钮，系统将自动生成包含企业服务器连接地址的专属二维码。

> 📷 **[截图占位 1-1]** 管理后台组织设置页中的自定义服务器配置区与二维码展示弹窗  

![admin_custom_server_create](/img/development/apns/admin_custom_server_create.png)

![admin_custom_server_qr](/img/development/apns/admin_custom_server_qr.png)

---

## 3. 手机端连接企业服务器

### 3.1 扫码快速连接（推荐）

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

### 3.2 手动添加服务器地址（备用方式）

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

### 3.3 多服务器切换与一键恢复默认官方服务器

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

## 4. 常见问题与排错（服务器连接）

| 常见现象 | 可能原因 | 排查与解决方法 |
| --- | --- | --- |
| 扫码后提示“无法连接服务器”或请求超时 | 1. 填写的域名解析未生效<br />2. 手机网络无法访问内网 IP<br />3. 防火墙拦截了服务端口 | 1. 确认手机处于公司同一局域网（Wi-Fi），或域名已做公网解析。<br />2. 检查微语服务器对应端口（默认 `9003`、`443`）是否在路由器/安全组对外放通。<br />3. 使用手机 Safari 浏览器直接打开该域名，确认能否显示登录页。 |

## 相关文档

- [自定义服务器与 APNs 推送对接](./custom_server_apns_push.md)：自定义服务器与 APNs 推送完整对接流程
- [iOS APNs 离线推送](./apns_push.md)：APNs 证书配置与离线推送测试

## 参考链接

- [微语管理后台](https://www.weiyuai.cn/admin)
- [下载微语iOSApp](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586)
- [下载微语AndroidApp](https://www.weiyuai.cn/download/weiyu-android.apk)
