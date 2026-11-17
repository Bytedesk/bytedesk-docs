---
sidebar_label: RustFS
sidebar_position: 9
---

# RustFS 物件儲存

:::tip 系統需求

- 作業系統：Ubuntu 22.04 LTS / CentOS 8 / Windows Server 2019
- 伺服器建議配置：2核4G記憶體，50GB儲存空間
- 網路：支援HTTP/HTTPS存取
:::

:::info 第三方元件說明
以下說明僅供參考，具體配置和使用方法請參考 [RustFS 官方文件](https://docs.rustfs.com/)。
:::

[RustFS](https://github.com/rustfs/rustfs) 是用 Rust 編寫、Apache 2.0 授權的高效能分散式物件儲存，100% S3 協定相容。MinIO 儲存庫已歸檔並轉向閉源/AGPL，RustFS 是其開源繼任者：埠布局相同（API 9000 / Console 9001）、path-style URL 相同。微語應用透過通用 S3 用戶端存取，**零程式碼改動**即可切換——建桶、公讀策略、上傳下載、預簽名 URL 均已端到端實測通過。

功能層面的使用說明參見 [RustFS 物件儲存](../../development/rustfs.md)，本頁介紹部署與配置啟用步驟。

## Docker 部署

RustFS 以獨立 compose 檔案（`deploy/docker/compose/compose-rustfs.yaml`）提供，透過 `rustfs` 關鍵字啟用：

```bash
cd deploy/docker

# 與中介軟體一起啟動（原始碼本地開發）
./start.sh middleware rustfs

# 或與應用全棧一起啟動
./start.sh all rustfs

# 停止 / 刪除
./stop.sh stop all rustfs
./stop.sh down all rustfs
```

啟動後存取：

| 端點 | 位址 | 說明 |
| --- | --- | --- |
| RustFS 控制台 | `http://127.0.0.1:19001` | 使用 `.env` 中的 `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` 登入 |
| S3 API | `http://127.0.0.1:19000` | 健康檢查：`/minio/health/live`（MinIO 相容別名） |

:::warning 與 MinIO 埠衝突
RustFS 與 MinIO 使用相同的宿主埠（19000/19001），**二者不可同時執行**。切換前先執行 `docker stop minio-bytedesk`。
:::

### 憑證說明

- 預設憑證為 `rustfsadmin` / `rustfsadmin`（access 與 secret 相同），**生產環境必須修改**，在 `.env` 中配置：

```bash
# deploy/docker/.env
RUSTFS_ACCESS_KEY=<你的access-key>
RUSTFS_SECRET_KEY=<你的secret-key>
```

- 格式約束：access key 5~20 字元、secret key 8~40 字元，建議純字母數字（含特殊字元的組合可能鑑權失敗）
- 容器以非 root 使用者（uid 10001）執行，資料存於命名卷 `bytedesk_rustfs_data`；如 bind-mount 宿主目錄需 `chown 10001`

## properties 中啟用配置（步驟）

僅啟動 RustFS 容器**不會**改變上傳行為——在開啟下方開關之前，應用仍使用本地磁碟儲存。

### 方式一：Docker 部署（透過 `.env`）

```bash
# deploy/docker/.env —— 推薦使用 BYTEDESK_STORAGE_* 命名空間
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=http://bytedesk-rustfs:9000
BYTEDESK_STORAGE_ACCESS_KEY=rustfsadmin
BYTEDESK_STORAGE_SECRET_KEY=rustfsadmin
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
```

然後重建應用容器（`./stop.sh down all && ./start.sh all rustfs`）。


### 方式二：原始碼執行（透過 properties 檔案）

編輯 `starter/src/main/resources/properties/<profile>/upload.properties`（如 `properties/local/upload.properties`）：

```properties
# S3 物件儲存設定
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=http://127.0.0.1:19000
bytedesk.storage.access-key=rustfsadmin
bytedesk.storage.secret-key=rustfsadmin
bytedesk.storage.bucket-name=bytedesk

# 可選：私有桶模式（跳過公開讀策略，改用預簽名直鏈）
# bytedesk.storage.public-read=false
# bytedesk.storage.presigned-expiry-days=7   # SigV4 協定上限 7 天
```

重啟應用後，啟動時會自動建立儲存桶（預設 `bytedesk`）並設定公開讀取策略。若策略設定失敗（後端不相容），僅記錄告警不阻斷啟動，可設 `public-read=false` 或透過 RustFS 控制台 / `rc anonymous` 手動配置匿名讀取。

:::note Storage selection
Only `bytedesk.storage.provider=s3` enables S3. Configure all connection fields using `bytedesk.storage.*`.
:::

## 從 MinIO 遷移

1. 停止 MinIO：`docker stop minio-bytedesk`
2. 啟動 RustFS：`./start.sh all rustfs`
3. 存量資料遷移：`rc mirror`（rustfs-cli，Tier 1 支援）或 `mc mirror`（MinIO 用戶端，Tier 2 支援）
4. 應用側 endpoint 切換為 `http://bytedesk-rustfs:9000` 並重啟

完整說明參見 [deploy/docker/readme/readme.rustfs.md](https://github.com/Bytedesk/bytedesk/blob/main/deploy/docker/readme/readme.rustfs.md)。
