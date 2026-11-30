---
sidebar_label: 上傳與儲存設定
sidebar_position: 32
---

# 檔案上傳與儲存設定

系統**預設使用本機磁碟**，也可切換至 MinIO 或 RustFS 等 S3 相容物件儲存。
`./start.sh` 預設不啟動這兩個服務；加入 `minio` / `rustfs` 關鍵字僅啟動元件，不會自動切換應用程式儲存。

## 設定檔與預設值

上傳目錄、安全限制及物件儲存設定已統一放入 `upload.properties`，
不需要另外建立 `storage.properties` 或 `rustfs.properties`。

| 部署方式 / profile | 設定位置 | 本機目錄預設值 | 本機存取網址範本 |
| --- | --- | --- | --- |
| 原始碼 local | `starter/src/main/resources/properties/local/upload.properties` | `uploads` | `http://192.168.0.194:9003` |
| 原始碼 open / noai | `starter/src/main/resources/properties/<profile>/upload.properties` | `uploads` | `http://127.0.0.1:9003` |
| 原始碼 prod | 執行目錄下 `./config/prod/upload.properties`；範本位於 `starter/src/main/resources/properties/prod/` | `/var/www/html/weiyuai/file` | `https://www.weiyuai.cn` |
| 原始碼 kingbase | `starter/src/main/resources/application-kingbase.properties` | 查看實際生效設定 | 查看實際生效設定 |
| Docker | `deploy/docker/.env` 和 `compose/compose-bytedesk.yaml` | `/app/uploads` | `http://127.0.0.1:9003` |

以上為儲存庫範本值，不會自動偵測伺服器網址，請替換為實際部署網址。
相對目錄以應用程式的工作目錄為基準，而非設定檔所在目錄。
Docker 的 `/app/uploads` 預設掛載具名磁碟區 `bytedesk_upload_data`。

原始碼與 Docker 皆明確預設使用 local。僅 provider=s3 啟用物件儲存；S3 存取憑證預設留空，須明確設定。

## 設定本機上傳目錄

修改實際 profile 的 `upload.properties`，取代既有鍵值，請勿重複新增：

```properties
bytedesk.upload.dir=/data/bytedesk/uploads
bytedesk.upload.url=https://support.example.com
bytedesk.storage.provider=local
```

建立目錄並授予應用程式執行使用者讀寫權限，路徑結尾不要加 `/`。
`upload.url` 是瀏覽器可存取的應用程式基礎網址，不是磁碟目錄或 S3 endpoint。
修改時保留既有 `bytedesk.upload.security.*` 上傳安全限制。

Docker 在 `.env` 中設定 `BYTEDESK_UPLOAD_URL=https://support.example.com`。
目前 Compose 固定 `BYTEDESK_UPLOAD_DIR=/app/uploads`，僅在 `.env` 修改目錄不會生效。
若要使用主機目錄，將應用程式的 `upload_data:/app/uploads` 掛載取代為
`/data/bytedesk/uploads:/app/uploads`，保留其他掛載，並確保容器使用者具有寫入權限。
更換掛載前備份並複製既有檔案，避免舊資料暫時無法存取。

## Docker：Local 切換至 MinIO / RustFS

以下命令於 `deploy/docker` 執行。修改既有 `.env`，不要用範例檔覆蓋正式環境設定。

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

以上範例中的佔位字元均非可用憑證，使用前須逐處取代：

| 佔位字元 | 含義 | 取代為 |
| --- | --- | --- |
| `REPLACE_WITH_ACCESS` | S3 存取金鑰（類似使用者名稱的標識） | 儲存帳號的存取金鑰：MinIO 對應 `MINIO_ROOT_USER`，RustFS 對應 `RUSTFS_ACCESS_KEY` |
| `REPLACE_WITH_STRONG_SECRET` | S3 私有金鑰（帳號密碼） | 儲存帳號的私有金鑰：MinIO 對應 `MINIO_ROOT_PASSWORD`，RustFS 對應 `RUSTFS_SECRET_KEY` |
| `https://storage.example.com` | S3 API 位址佔位字元 | 應用程式與瀏覽器皆可存取的真實 S3 API 位址 |
| `https://support.example.com` | 應用程式網址佔位字元 | 部署環境對外可存取的應用程式基礎網址 |

應用程式側金鑰（`BYTEDESK_STORAGE_ACCESS_KEY` / `BYTEDESK_STORAGE_SECRET_KEY`，或
`bytedesk.storage.access-key` / `bytedesk.storage.secret-key`）必須與儲存服務側的值完全一致，不會自動繼承。
存取金鑰為自訂標識（至少 3 個字元），不要使用真實使用者名稱或電子郵件；私有金鑰為強隨機密碼（至少 8 個字元），
可用 `openssl rand -base64 24` 產生。測試預設值（MinIO `minioadmin` / `minioadmin123`，RustFS `rustfsadmin` / `rustfsadmin`）
僅用於本機驗證，正式環境必須更換。非預設部署須保留原資料庫/MQ 關鍵字。兩者皆映射 API `19000`、主控台 `19001`，不能同時啟動。
元件詳情參見 [MinIO](./minio.md) 和 [RustFS](./rustfs.md)。

:::warning 存取網址與權限
`https://storage.example.com` 是佔位網址，使用前須設定 DNS、TLS 和指向 S3 API 的反向代理，
或改用應用程式和瀏覽器皆可存取的伺服器網址。目前同一個 endpoint 用於連接儲存及產生檔案 URL；
`bytedesk-minio:9000`、`bytedesk-rustfs:9000` 等容器名稱通常僅容器內部可達。
不要使用主控台連接埠。公開讀取允許匿名下載，僅在業務允許時啟用。
`public-read=false` 會略過設定公開原則並傳回最長 7 天的預簽章 URL，
不會撤銷既有公開權限。須評估歷史連結的長期有效性，不要事後取代簽章 URL 的網域。
:::

## 原始碼執行：切換至物件儲存

在對應的 `upload.properties` 中保留既有上傳設定，新增或修改：

```properties
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=https://storage.example.com
bytedesk.storage.access-key=REPLACE_WITH_ACCESS
bytedesk.storage.secret-key=REPLACE_WITH_STRONG_SECRET
bytedesk.storage.bucket-name=bytedesk
bytedesk.storage.region=us-east-1
bytedesk.storage.public-read=true
```

MinIO、RustFS 僅網址和憑證不同；`http://127.0.0.1:19000` 僅適合同機測試。
**儲存後端僅由 `bytedesk.storage.provider` 選擇：`local` 為本機磁碟，`s3` 為 S3 相容物件儲存。**
一般上傳流程僅在 `storage.provider=s3` 時啟用 S3，所有連線欄位皆讀取 `storage.*`，不再回退至舊設定。

prod 僅從外部 `./config/prod/upload.properties` 讀取上傳與儲存設定，不再匯入舊儲存檔案。
升級前將儲存設定遷移為該檔案中的 `bytedesk.storage.*`，使用物件儲存時明確設定 provider=s3。

## 套用設定、驗證與切回本機

- 原始碼：修改外部設定後重新啟動；修改 classpath 設定後重新建置並啟動。
- Docker：重新執行對應的 `./start.sh ...` 更新容器。僅 `docker restart` 不會更新環境變數。
  shell 匯出變數優先於 `.env`；不要手動維護腳本產生的 `.env.app`。
- 上傳一張圖片和一個附件，檢查桶內新增物件或本機目錄新增檔案，再從實際使用者瀏覽器開啟傳回的 URL。
  不能僅以應用程式啟動成功判斷切換完成。

切回本機時，Docker 設定 `BYTEDESK_STORAGE_PROVIDER=local`；
原始碼設定 `bytedesk.storage.provider=local`。
確認本機目錄和網址正確後重新套用設定並驗證。腳本不會自動停止已執行的物件儲存容器。

:::caution 歷史檔案與遷移
更換目錄或後端只影響新上傳，不會自動複製檔案、改寫資料庫 URL 或遷移聊天/知識庫參照。
遷移前備份設定、資料庫和檔案，保留舊檔案及原存取入口，驗證歷史連結後再清理。
不要使用 `down -v` 刪除資料磁碟區。切回本機也不會自動將 S3 物件下載至本機。
:::
