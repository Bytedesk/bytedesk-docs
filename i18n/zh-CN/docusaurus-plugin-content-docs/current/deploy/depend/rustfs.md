---
sidebar_label: RustFS
sidebar_position: 9
---

# RustFS 对象存储

:::tip 系统要求

- 操作系统：Ubuntu 22.04 LTS / CentOS 8 / Windows Server 2019
- 服务器推荐配置：2核4G内存，50GB存储空间
- 网络：支持HTTP/HTTPS访问
:::

:::info 第三方组件说明
以下说明仅供参考，具体配置和使用方法请参考 [RustFS 官方文档](https://docs.rustfs.com/)。
:::

[RustFS](https://github.com/rustfs/rustfs) 是用 Rust 编写、Apache 2.0 许可的高性能分布式对象存储，100% S3 协议兼容。MinIO 仓库已归档并转向闭源/AGPL，RustFS 是其开源继任者：端口布局相同（API 9000 / Console 9001）、path-style URL 相同。微语应用通过通用 S3 客户端访问，**零代码改动**即可切换——建桶、公读策略、上传下载、预签名 URL 均已端到端实测通过。

功能层面的使用说明参见 [RustFS 对象存储](../../development/rustfs.md)，本页介绍部署与配置启用步骤。

## Docker 部署

RustFS 以独立 compose 文件（`deploy/docker/compose/compose-rustfs.yaml`）提供，通过 `rustfs` 关键字启用：

```bash
cd deploy/docker

# 与中间件一起启动（源码本地开发）
./start.sh middleware rustfs

# 或与应用全栈一起启动
./start.sh all rustfs

# 停止 / 删除
./stop.sh stop all rustfs
./stop.sh down all rustfs
```

启动后访问：

| 端点 | 地址 | 说明 |
| --- | --- | --- |
| RustFS 控制台 | `http://127.0.0.1:19001` | 使用 `.env` 中的 `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` 登录 |
| S3 API | `http://127.0.0.1:19000` | 健康检查：`/minio/health/live`（MinIO 兼容别名） |

:::warning 与 MinIO 端口冲突
RustFS 与 MinIO 使用相同的宿主端口（19000/19001），**二者不可同时运行**。切换前先执行 `docker stop minio-bytedesk`。
:::

### 凭据说明

- 默认凭据为 `rustfsadmin` / `rustfsadmin`（access 与 secret 相同），**生产环境必须修改**，在 `.env` 中配置：

```bash
# deploy/docker/.env
RUSTFS_ACCESS_KEY=<你的access-key>
RUSTFS_SECRET_KEY=<你的secret-key>
```

- 格式约束：access key 5~20 字符、secret key 8~40 字符，建议纯字母数字（含特殊字符的组合可能鉴权失败）
- 容器以非 root 用户（uid 10001）运行，数据存于命名卷 `bytedesk_rustfs_data`；如 bind-mount 宿主目录需 `chown 10001`

## properties 中启用配置（步骤）

仅启动 RustFS 容器**不会**改变上传行为——在开启下方开关之前，应用仍使用本地磁盘存储。

### 方式一：Docker 部署（通过 `.env`）

```bash
# deploy/docker/.env —— 推荐使用 BYTEDESK_STORAGE_* 命名空间
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=http://bytedesk-rustfs:9000
BYTEDESK_STORAGE_ACCESS_KEY=rustfsadmin
BYTEDESK_STORAGE_SECRET_KEY=rustfsadmin
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
```

然后重建应用容器（`./stop.sh down all && ./start.sh all rustfs`）。


### 方式二：源码运行（通过 properties 文件）

编辑 `starter/src/main/resources/properties/<profile>/upload.properties`（如 `properties/local/upload.properties`）：

```properties
# S3 对象存储配置
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=http://127.0.0.1:19000
bytedesk.storage.access-key=rustfsadmin
bytedesk.storage.secret-key=rustfsadmin
bytedesk.storage.bucket-name=bytedesk

# 可选：私有桶模式（跳过公开读策略，改用预签名直链）
# bytedesk.storage.public-read=false
# bytedesk.storage.presigned-expiry-days=7   # SigV4 协议上限 7 天
```

重启应用后，启动时会自动创建存储桶（默认 `bytedesk`）并设置公开读策略。若策略设置失败（后端不兼容），仅记录告警不阻断启动，可设 `public-read=false` 或通过 RustFS 控制台 / `rc anonymous` 手动配置匿名读取。

:::note 配置解析顺序
仅 `bytedesk.storage.provider=s3` 启用 S3；所有连接配置使用 `bytedesk.storage.*`，不再回退旧配置。
:::

## 从 MinIO 迁移

1. 停止 MinIO：`docker stop minio-bytedesk`
2. 启动 RustFS：`./start.sh all rustfs`
3. 存量数据迁移：`rc mirror`（rustfs-cli，Tier 1 支持）或 `mc mirror`（MinIO 客户端，Tier 2 支持）
4. 应用侧 endpoint 切换为 `http://bytedesk-rustfs:9000` 并重启

完整说明参见 [deploy/docker/readme/readme.rustfs.md](https://github.com/Bytedesk/bytedesk/blob/main/deploy/docker/readme/readme.rustfs.md)。
