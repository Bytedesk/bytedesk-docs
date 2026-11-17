---
sidebar_label: RustFS 物件儲存
sidebar_position: 85
---

# RustFS 物件儲存

[RustFS](https://github.com/rustfs/rustfs) 是用 Rust 編寫、Apache 2.0 授權的高效能分散式物件儲存，100% S3 協定相容。由於 MinIO 儲存庫已歸檔並轉向閉源/AGPL，微語從 2026-10 起新增支援 RustFS 作為物件儲存後端——與 MinIO 同埠布局（API 9000 / Console 9001）、同 path-style URL，應用側**零程式碼改動**即可切換。

:::info 與 MinIO 的關係
RustFS 與 MinIO 在微語中是完全等價的可選項：上傳鏈路、配置方式、API 介面全部一致，僅 endpoint 與憑證指向不同。已有 MinIO 部署無需遷移即可繼續使用（參見[物件儲存（MinIO）](./minio.md)）；新部署推薦 RustFS。
:::

## 功能介紹

- **S3 全相容**：微語使用通用 S3 用戶端存取 RustFS，建桶、公讀策略、上傳、下載、預簽名 URL、刪除等全部能力實測通過
- **預設本地儲存不受影響**：不開啟物件儲存開關時，上傳檔案仍儲存在應用本地磁碟
- **多實例共享儲存**：多台應用伺服器共享同一份檔案
- **資料自主可控**：RustFS 部署在您自己的伺服器上，Apache 2.0 授權無商用限制

## 使用前提

| 條件 | 說明 |
| --- | --- |
| Docker 環境 | 伺服器已安裝 Docker |
| RustFS 服務 | 已透過啟動腳本拉起（見下文第一步） |
| 應用開關 | `bytedesk.storage.provider=s3` |

## 如何開啟（管理員操作）

### 第一步：啟動 RustFS 服務

```bash
cd deploy/docker

# 與中介軟體一起啟動
./start.sh middleware rustfs

# 或與應用一起啟動
./start.sh all rustfs
```

啟動後存取：

- RustFS 控制台：`http://127.0.0.1:19001`（使用 `.env` 中的 `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` 登入）
- S3 API：`http://127.0.0.1:19000`

:::warning 埠互斥
RustFS 與 MinIO 使用相同的宿主埠（19000/19001），二者不可同時啟動；切換前先執行 `docker stop minio-bytedesk`。
:::

### 第二步：修改 .env 配置

```bash
# .env 中追加（推薦新命名空間）
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=http://bytedesk-rustfs:9000
BYTEDESK_STORAGE_ACCESS_KEY=rustfsadmin
BYTEDESK_STORAGE_SECRET_KEY=rustfsadmin
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
```


### 第三步：重啟微語

重啟後微語會自動建立儲存桶（預設 `bytedesk`）並設定為公開讀取，上傳的檔案將儲存到 RustFS。

## 原始碼執行配置

原始碼本地執行時，在 `starter/src/main/resources/properties/<profile>/upload.properties` 中配置：

```properties
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=http://127.0.0.1:19000
bytedesk.storage.access-key=rustfsadmin
bytedesk.storage.secret-key=rustfsadmin
bytedesk.storage.bucket-name=bytedesk
```

## 憑證說明

- 預設憑證為 `rustfsadmin` / `rustfsadmin`（access 與 secret 相同），**生產環境必須修改**
- 格式約束：access key 5~20 字元、secret key 8~40 字元，建議純字母數字（含特殊字元的組合可能鑑權失敗）

## 私有桶模式（預簽名直鏈）

預設對儲存桶設定公開讀策略（`bytedesk.storage.public-read=true`，保持與 MinIO 行為一致）。如需私有桶：

```properties
bytedesk.storage.public-read=false
# 預簽名 URL 有效期（天），SigV4 協定上限 7 天
bytedesk.storage.presigned-expiry-days=7
```

此時檔案 URL 改用預簽名直鏈（有效期最長 7 天），不再依賴桶公開讀策略。注意：預簽名 URL 過期後歷史訊息中的直鏈將失效，需透過重新取得存取。

## 從 MinIO 遷移

1. 停止 MinIO：`docker stop minio-bytedesk`
2. 啟動 RustFS：`./start.sh all rustfs`
3. 存量資料遷移（任選其一）：
   - `rc mirror`（rustfs-cli 用戶端，對 RustFS 為 Tier 1 支援）
   - `mc mirror`（MinIO 用戶端，對 RustFS 為 Tier 2 支援）
4. 應用側 endpoint 切換為 `http://bytedesk-rustfs:9000` 並重啟微語

## 常見問題

**Q: 切換到 RustFS 後歷史 MinIO 檔案還能存取嗎？**
A: 不能直接存取——檔案仍在 MinIO 資料卷中。需先完成資料遷移（`rc mirror` / `mc mirror`）再切換，或將 MinIO 資料卷掛載遷移。

**Q: RustFS 和 MinIO 能同時執行嗎？**
A: 預設埠布局下不能（埠衝突）。如確需並存，需修改其中一個的宿主埠映射。

**Q: 預簽名 URL 過期了怎麼辦？**
A: 預簽名 URL 最長 7 天（SigV4 協定限制）。過期後透過微語的上傳記錄介面重新取得下載連結，或將桶設為公開讀模式。
