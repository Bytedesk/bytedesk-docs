---
sidebar_label: RustFS 对象存储
sidebar_position: 85
---

# RustFS 对象存储

[RustFS](https://github.com/rustfs/rustfs) 是用 Rust 编写、Apache 2.0 许可的高性能分布式对象存储，100% S3 协议兼容。由于 MinIO 仓库已归档并转向闭源/AGPL，微语从 2026-10 起新增支持 RustFS 作为对象存储后端——与 MinIO 同端口布局（API 9000 / Console 9001）、同 path-style URL，应用侧**零代码改动**即可切换。

:::info 与 MinIO 的关系
RustFS 与 MinIO 在微语中是完全等价的可选项：上传链路、配置方式、API 接口全部一致，仅 endpoint 与凭据指向不同。已有 MinIO 部署无需迁移即可继续使用（参见[对象存储（MinIO）](./minio.md)）；新部署推荐 RustFS。
:::

## 功能介绍

- **S3 全兼容**：微语使用通用 S3 客户端访问 RustFS，建桶、公读策略、上传、下载、预签名 URL、删除等全部能力实测通过
- **默认本地存储不受影响**：不开启对象存储开关时，上传文件仍保存在应用本地磁盘
- **多实例共享存储**：多台应用服务器共享同一份文件
- **数据自主可控**：RustFS 部署在您自己的服务器上，Apache 2.0 许可无商用限制

## 使用前提

| 条件 | 说明 |
| --- | --- |
| Docker 环境 | 服务器已安装 Docker |
| RustFS 服务 | 已通过启动脚本拉起（见下文第一步） |
| 应用开关 | `bytedesk.storage.provider=s3` |

## 如何开启（管理员操作）

### 第一步：启动 RustFS 服务

```bash
cd deploy/docker

# 与中间件一起启动
./start.sh middleware rustfs

# 或与应用一起启动
./start.sh all rustfs
```

启动后访问：

- RustFS 控制台：`http://127.0.0.1:19001`（使用 `.env` 中的 `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` 登录）
- S3 API：`http://127.0.0.1:19000`

:::warning 端口互斥
RustFS 与 MinIO 使用相同的宿主端口（19000/19001），二者不可同时启动；切换前先执行 `docker stop minio-bytedesk`。
:::

### 第二步：修改 .env 配置

```bash
# .env 中追加（推荐新命名空间）
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=http://bytedesk-rustfs:9000
BYTEDESK_STORAGE_ACCESS_KEY=rustfsadmin
BYTEDESK_STORAGE_SECRET_KEY=rustfsadmin
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
```


### 第三步：重启微语

重启后微语会自动创建存储桶（默认 `bytedesk`）并设置为公开读取，上传的文件将保存到 RustFS。

## 源码运行配置

源码本地运行时，在 `starter/src/main/resources/properties/<profile>/upload.properties` 中配置：

```properties
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=http://127.0.0.1:19000
bytedesk.storage.access-key=rustfsadmin
bytedesk.storage.secret-key=rustfsadmin
bytedesk.storage.bucket-name=bytedesk
```

## 凭据说明

- 默认凭据为 `rustfsadmin` / `rustfsadmin`（access 与 secret 相同），**生产环境必须修改**
- 格式约束：access key 5~20 字符、secret key 8~40 字符，建议纯字母数字（含特殊字符的组合可能鉴权失败）

## 私有桶模式（预签名直链）

默认对存储桶设置公开读策略（`bytedesk.storage.public-read=true`，保持与 MinIO 行为一致）。如需私有桶：

```properties
bytedesk.storage.public-read=false
# 预签名 URL 有效期（天），SigV4 协议上限 7 天
bytedesk.storage.presigned-expiry-days=7
```

此时文件 URL 改用预签名直链（有效期最长 7 天），不再依赖桶公开读策略。注意：预签名 URL 过期后历史消息中的直链将失效，需通过重新获取访问。

## 从 MinIO 迁移

1. 停止 MinIO：`docker stop minio-bytedesk`
2. 启动 RustFS：`./start.sh all rustfs`
3. 存量数据迁移（任选其一）：
   - `rc mirror`（rustfs-cli 客户端，对 RustFS 为 Tier 1 支持）
   - `mc mirror`（MinIO 客户端，对 RustFS 为 Tier 2 支持）
4. 应用侧 endpoint 切换为 `http://bytedesk-rustfs:9000` 并重启微语

## 常见问题

**Q: 切换到 RustFS 后历史 MinIO 文件还能访问吗？**
A: 不能直接访问——文件仍在 MinIO 数据卷中。需先完成数据迁移（`rc mirror` / `mc mirror`）再切换，或将 MinIO 数据卷挂载迁移。

**Q: RustFS 和 MinIO 能同时运行吗？**
A: 默认端口布局下不能（端口冲突）。如确需并存，需修改其中一个的宿主端口映射。

**Q: 预签名 URL 过期了怎么办？**
A: 预签名 URL 最长 7 天（SigV4 协议限制）。过期后通过微语的上传记录接口重新获取下载链接，或将桶设为公开读模式。
