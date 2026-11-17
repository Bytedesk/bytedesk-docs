---
sidebar_label: 上传与存储配置
sidebar_position: 32
---

# 文件上传与存储配置

系统**默认使用本地磁盘**，也可切换到 MinIO 或 RustFS 等 S3 兼容对象存储。
`./start.sh` 默认不启动这两个服务；添加 `minio` / `rustfs` 关键字仅启动组件，不会自动切换应用存储。

## 配置文件与默认值

上传目录、安全限制及对象存储配置已统一放入 `upload.properties`，无需单独创建存储配置文件。

源码与 Docker 均显式默认使用 local。仅 provider=s3 启用对象存储；S3 访问凭据默认留空，须显式配置。

## 设置本地上传目录

修改实际 profile 的 `upload.properties`，替换已有键，不要重复追加：

```properties
bytedesk.upload.dir=/data/bytedesk/uploads
bytedesk.upload.url=https://support.example.com
bytedesk.storage.provider=local
```

创建目录并赋予应用运行用户读写权限，路径末尾不要带 `/`。
`upload.url` 是浏览器可访问的应用基础地址，不是磁盘目录或 S3 endpoint。
修改时保留已有 `bytedesk.upload.security.*` 上传安全限制。

Docker 在 `.env` 中设置 `BYTEDESK_UPLOAD_URL=https://support.example.com`。
当前 Compose 固定 `BYTEDESK_UPLOAD_DIR=/app/uploads`，仅在 `.env` 中修改目录不会生效。
如需使用宿主机目录，将应用的 `upload_data:/app/uploads` 挂载替换为
`/data/bytedesk/uploads:/app/uploads`，保留其他挂载，并确保容器用户有写权限。
更换挂载前备份并复制原有文件，避免旧数据暂时不可见。

## Docker：Local 切换到 MinIO / RustFS

以下命令在 `deploy/docker` 中执行。修改已有 `.env`，不要用示例文件覆盖生产配置。

### MinIO

```dotenv
MINIO_ROOT_USER=REPLACE_WITH_ACCESS
MINIO_ROOT_PASSWORD=REPLACE_WITH_STRONG_SECRET
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=https://storage.example.com
BYTEDESK_STORAGE_ACCESS_KEY=REPLACE_WITH_ACCESS
BYTEDESK_STORAGE_SECRET_KEY=REPLACE_WITH_STRONG_SECRET
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
BYTEDESK_STORAGE_PUBLIC_READ=true
```

```bash
./start.sh all minio
```

### RustFS

```dotenv
RUSTFS_ACCESS_KEY=REPLACE_WITH_ACCESS
RUSTFS_SECRET_KEY=REPLACE_WITH_STRONG_SECRET
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=https://storage.example.com
BYTEDESK_STORAGE_ACCESS_KEY=REPLACE_WITH_ACCESS
BYTEDESK_STORAGE_SECRET_KEY=REPLACE_WITH_STRONG_SECRET
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
BYTEDESK_STORAGE_PUBLIC_READ=true
```

```bash
./start.sh all rustfs
```

以上示例中的占位符均非可用凭据，使用前须逐处替换：

| 占位符 | 含义 | 替换为 |
| --- | --- | --- |
| `REPLACE_WITH_ACCESS` | S3 访问密钥（类似用户名的标识） | 存储账号的访问密钥：MinIO 对应 `MINIO_ROOT_USER`，RustFS 对应 `RUSTFS_ACCESS_KEY` |
| `REPLACE_WITH_STRONG_SECRET` | S3 私有密钥（账号密码） | 存储账号的私有密钥：MinIO 对应 `MINIO_ROOT_PASSWORD`，RustFS 对应 `RUSTFS_SECRET_KEY` |
| `https://storage.example.com` | S3 API 地址占位符 | 应用与浏览器均可访问的真实 S3 API 地址 |
| `https://support.example.com` | 应用地址占位符 | 部署环境对外可访问的应用基础地址 |

应用侧密钥（`BYTEDESK_STORAGE_ACCESS_KEY` / `BYTEDESK_STORAGE_SECRET_KEY`，或
`bytedesk.storage.access-key` / `bytedesk.storage.secret-key`）必须与存储服务侧的值完全一致，不会自动继承。
访问密钥为自定义标识（至少 3 个字符），不要使用真实用户名或邮箱；私有密钥为强随机密码（至少 8 个字符），
可用 `openssl rand -base64 24` 生成。测试默认值（MinIO `minioadmin` / `minioadmin123`，RustFS `rustfsadmin` / `rustfsadmin`）
仅用于本地验证，生产环境必须更换。非默认部署需保留原数据库/MQ 关键字。两者都映射 API `19000`、控制台 `19001`，不能同时启动。
组件详情参见 [MinIO](./minio.md) 和 [RustFS](./rustfs.md)。

:::warning 访问地址与权限
`https://storage.example.com` 是占位地址，使用前需配置 DNS、TLS 和指向 S3 API 的反向代理，
或改用应用和浏览器均能访问的服务器地址。当前同一个 endpoint 用于连接存储及生成文件 URL；
`bytedesk-minio:9000`、`bytedesk-rustfs:9000` 等容器名通常仅容器内部可达。
不要使用控制台端口。公开读允许匿名下载，仅在业务允许时启用。
`public-read=false` 会跳过设置公开策略并返回最长 7 天的预签名 URL，
不会撤销已有公开权限。需评估历史链接的长期有效性，不要事后替换签名 URL 的域名。
:::

## 源码运行：切换到对象存储

在对应 `upload.properties` 中保留已有上传配置，添加或修改：

```properties
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=https://storage.example.com
bytedesk.storage.access-key=REPLACE_WITH_ACCESS
bytedesk.storage.secret-key=REPLACE_WITH_STRONG_SECRET
bytedesk.storage.bucket-name=bytedesk
bytedesk.storage.region=us-east-1
bytedesk.storage.public-read=true
```

MinIO、RustFS 仅地址和凭据不同；`http://127.0.0.1:19000` 仅适合同机测试。
**存储后端仅由 `bytedesk.storage.provider` 选择：`local` 为本地磁盘，`s3` 为 S3 兼容对象存储。**
普通上传流程仅在 `storage.provider=s3` 时启用 S3，所有连接字段均读取 `storage.*`，不再回退到旧配置。

prod 仅从外部 `./config/prod/upload.properties` 读取上传与存储配置，不再导入旧存储文件。
升级前将存储设置迁移为该文件中的 `bytedesk.storage.*`，使用对象存储时显式设置 provider=s3。

## 应用配置、验证与切回本地

- 源码：修改外部配置后重启；修改 classpath 配置后重新构建并重启。
- Docker：重新执行对应 `./start.sh ...` 更新容器。仅 `docker restart` 不会更新环境变量。
  shell 导出变量优先于 `.env`；不要手工维护脚本生成的 `.env.app`。
- 上传一张图片和一个附件，检查桶内新增对象或本地目录新增文件，再从实际用户浏览器打开返回 URL。
  不能仅以应用启动成功判断切换完成。

切回本地时，Docker 设置 `BYTEDESK_STORAGE_PROVIDER=local`；
源码设置 `bytedesk.storage.provider=local`。
确认本地目录和访问地址正确后重新应用配置并验证。脚本不会自动停止已运行的对象存储容器。

:::caution 历史文件与迁移
更换目录或后端只影响新上传，不会自动复制文件、改写数据库 URL 或迁移聊天/知识库引用。
迁移前备份配置、数据库和文件，保留旧文件及原访问入口，验证历史链接后再清理。
不要使用 `down -v` 删除数据卷。切回本地也不会自动将 S3 对象下载到本地。
:::
