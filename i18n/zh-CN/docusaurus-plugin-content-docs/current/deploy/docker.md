---
title: Docker部署
sidebar_label: Docker部署
sidebar_position: 3
---

:::info 试用版License
需要试用版License？请参考：[如何申请licenseKey](../development/license.md)
:::

## 系统要求

:::tip 最低配置

- **操作系统**：Ubuntu 22.04 LTS（推荐）
- **服务器配置**：推荐 8核16G内存，如果使用4核8G至少2台，需要将中间件单独部署
- **Docker**：已安装Docker和Docker Compose

:::info 配置优化建议
如果服务器配置不够，可以分拆MySQL、Redis、Elasticsearch、ArtemisMQ等服务到其他服务器，仅保留核心服务在主服务器上。
:::

## 快速开始

### 步骤1：准备与进入目录

配置仓库地址 [Gitee](https://gitee.com/270580156/bytedesk-docker-compose) 或者 [Github](https://github.com/Bytedesk/bytedesk-docker-compose)。可以直接clone或下载zip解压。或者只需要[下载docker-compose.yaml](https://gitee.com/270580156/bytedesk-docker-compose/blob/master/docker/one/docker-compose.yaml) 或[复制docker-compose.yaml](https://gitee.com/270580156/bytedesk-docker-compose/blob/master/docker/one/docker-compose.yaml)内容并在本地创建同名文件。

```bash
git clone https://gitee.com/270580156/bytedesk-docker-compose.git
# 或 
# git clone https://github.com/Bytedesk/bytedesk-docker-compose.git
cd bytedesk-docker-compose/docker

# 如需自定义环境变量，先复制模板
# 注意：.env 务必使用 UTF-8 编码保存（推荐无 BOM），且值中不要包含中文全角引号或首尾空格，否则可能导致环境变量解析异常。
cp .env.example .env
```

### 步骤2：修改配置

#### 2.1 服务器IP配置

将 `.env` 中的 `127.0.0.1` 替换为你的服务器IP地址或域名（`start.sh` / `stop.sh` 会通过 `--env-file` 自动加载）：

```bash
# 请将 127.0.0.1 替换为你的服务器IP或域名
BYTEDESK_UPLOAD_URL=http://你的服务器IP:9003
BYTEDESK_KBASE_API_URL=http://你的服务器IP:9003
BYTEDESK_KBASE_HELPCENTER_API_URL=http://你的服务器IP:9003
BYTEDESK_KBASE_BLOG_API_URL=http://你的服务器IP:9003
BYTEDESK_FEATURES_AVATAR_BASE_URL=http://你的服务器IP:9003

# 外网可访问的 MQTT WebSocket 完整地址；当 WebSocket 端口（默认 9885）不对外开放（Nginx/反向代理）时配置
BYTEDESK_CUSTOM_MQTT_WEBSOCKET_URL=wss://你的域名/websocket
```

> 💡 **提示**：这些变量用于生成上传文件、知识库（帮助中心/博客）和头像的对外访问地址。本地默认值为 `http://127.0.0.1:9003`；生产环境必须改成服务器 IP 或域名，否则浏览器无法访问上传文件和帮助中心页面。

#### 2.2 配置licenseKey

在 `.env` 文件中设置 `BYTEDESK_LICENSE_KEY`，申请方式参考 [licenseKey](../development/license.md)：

```bash
# 官方微语管理后台-》设置-》License-》申请licenseKey
# 将申请到的 licenseKey 填入下方等号后面
BYTEDESK_LICENSE_KEY=
```

> 💡 **提示**：`start.sh` / `stop.sh` 会通过 `--env-file` 自动加载 `.env`，因此 licenseKey、数据库密码、API Key 等敏感信息统一写入 `.env` 即可，无需直接修改 compose 文件。若未申请 licenseKey，可先留空，系统将以社区版（试用）能力运行。

#### 2.3 云模型配置（智谱AI）

智谱AI链接：[https://www.bigmodel.cn/glm-coding?ic=QVGU6DW7QI](https://www.bigmodel.cn/glm-coding?ic=QVGU6DW7QI)

```yaml
environment:
  SPRING_AI_ZHIPUAI_API_KEY: 'sk-xxx'  # 替换为你的智谱AI API Key
  SPRING_AI_ZHIPUAI_CHAT_ENABLED: "true"
  SPRING_AI_ZHIPUAI_CHAT_OPTIONS_MODEL: glm-4-flash
  SPRING_AI_ZHIPUAI_CHAT_OPTIONS_TEMPERATURE: 0.7
  SPRING_AI_ZHIPUAI_EMBEDDING_ENABLED: "true"
  SPRING_AI_ZHIPUAI_EMBEDDING_OPTIONS_MODEL: embedding-2
```

> 💡 **提示**：注意修改镜像默认用户名密码，比如:Mysql/Redis等默认密码。

### 步骤3：默认启动（推荐）

```bash
# 1) MySQL + Artemis + 标准场景（默认发布组合）
# 启动
./start mysql artemis all
# 停止
./stop mysql artemis stop all
# 或 停止
./stop mysql artemis down all
```

> 💡 更多组合（PostgreSQL/Oracle、RabbitMQ、noai、call、全量 all）请参考：[Gitee-readme.zh.md](https://gitee.com/270580156/bytedesk-docker-compose/blob/master/readme.zh.md) 或 [Github-readme.zh.md](https://github.com/Bytedesk/bytedesk-docker-compose/blob/main/readme.zh.md)

## 访问系统

### 开放端口

如果使用的ip访问，没有使用域名访问的情况下，需要确保服务器开放以下端口：

- **9003** - WebApi/管理界面
- **9885** - WebSocket端口

如果使用域名访问（Nginx/反向代理），则无需特别对外开放 9003/9885，只需要开放 80/443 分别用于 http/https 访问即可。

> 💡 **提示**：当 WebSocket 端口（默认 9885）不对外开放时，请在 `.env` 中配置 `BYTEDESK_CUSTOM_MQTT_WEBSOCKET_URL`（见上文「2.1 服务器IP配置」），确保前端长连接正常。

### 登录信息

- 登录之后可以在个人设置中修改默认密码

```bash
# 将 127.0.0.1 替换为你的服务器IP
访问地址：http://127.0.0.1:9003/
默认账号：admin@email.com
默认密码：admin
```

## 镜像版本

上面docker compose文件中，默认使用的镜像版本是`bytedesk/bytedesk:latest`，如果需要指定其他版本，比如`bytedesk/bytedesk:1.0.0`，可以在docker compose文件中修改。

### 镜像版本号

可以在[Docker Hub](https://hub.docker.com/r/bytedesk/bytedesk)或[Github Release](https://github.com/Bytedesk/bytedesk/releases)查看。

## 国产信创

### 支持架构

arm64 和 amd64架构均支持。

![arches](/img/deploy/docker/docker_arches.png)

对于国产服务器，比如麒麟920，arm64架构，在拉取镜像时，需要指明系统架构：

```bash
# 拉取国内镜像（arm64）
docker pull --platform linux/arm64 registry.cn-hangzhou.aliyuncs.com/bytedesk/bytedesk:latest
# 或直接拉取docker官网镜像（arm64）
docker pull --platform linux/arm64 bytedesk/bytedesk:latest
```

## 生产环境配置

### 域名访问

对于生产环境，建议配置域名访问和HTTPS：

1. **安装配置Nginx**：参考[Nginx配置指南](./depend/nginx.md)
2. **配置SSL证书**：建议使用[Let's Encrypt](./depend/letsencrypt.md)免费证书

### Docker镜像选择

:::tip 镜像选择建议

- **国内用户**：建议使用阿里云镜像，下载速度更快
- **社区版**：`registry.cn-hangzhou.aliyuncs.com/bytedesk/bytedesk-ce:latest`
- **企业版/平台版**：`registry.cn-hangzhou.aliyuncs.com/bytedesk/bytedesk:latest`
:::

## 常见问题

- 参考 [常见问题](../faq)
- 更多Docker命令参考：[Docker常用命令](./depend/docker#升级bytedesk镜像)

## 参考链接

- [Harbor私有镜像管理](https://goharbor.io/)
- [申请licenseKey](../development/license.md)
- [微语项目仓库](https://github.com/Bytedesk/bytedesk)
- [微语社区版Docker镜像](https://hub.docker.com/r/bytedesk/bytedesk-ce)
- [微语企业版Docker镜像](https://hub.docker.com/r/bytedesk/bytedesk)
