---
sidebar_label: Upload and Storage
sidebar_position: 32
---

# File Upload and Storage Configuration

Uploads use **local disk by default**. MinIO and RustFS are optional S3-compatible backends.
Running `./start.sh` starts neither storage service; adding `minio` or `rustfs` starts the service but does not enable it in the application.

## Configuration Files and Defaults

Upload paths, security limits, and object storage settings are consolidated in `upload.properties`.
Separate `storage.properties` or `rustfs.properties` files are not required.

| Deployment / profile | Configuration location | Local directory | Local URL template |
| --- | --- | --- | --- |
| Source: local | `starter/src/main/resources/properties/local/upload.properties` | `uploads` | `http://192.168.0.194:9003` |
| Source: open / noai | `starter/src/main/resources/properties/<profile>/upload.properties` | `uploads` | `http://127.0.0.1:9003` |
| Source: prod | Runtime `./config/prod/upload.properties`; template in `starter/src/main/resources/properties/prod/` | `/var/www/html/weiyuai/file` | `https://www.weiyuai.cn` |
| Source: kingbase | `starter/src/main/resources/application-kingbase.properties` | Check the active profile settings | Check the active profile settings |
| Docker | `deploy/docker/.env` and `compose/compose-bytedesk.yaml` | `/app/uploads` | `http://127.0.0.1:9003` |

These are repository template values, not automatically detected server addresses. Replace them with your deployment's reachable URL.
Relative directories resolve from the application's working directory, not the configuration file's directory.
Docker persists `/app/uploads` in the named volume `bytedesk_upload_data`.

Source and Docker templates explicitly default to `storage.provider=local`.
Only `storage.provider=s3` enables object storage. Access and secret keys are empty by default and must be supplied for S3.

## Set a Local Upload Directory

Edit the active profile's `upload.properties`, replacing existing keys instead of appending duplicates:

```properties
bytedesk.upload.dir=/data/bytedesk/uploads
bytedesk.upload.url=https://support.example.com
bytedesk.storage.provider=local
```

Create the directory and grant the application user read/write permissions. Keep the path free of a trailing `/`.
`upload.url` is the application's externally reachable base URL, not a filesystem path or S3 endpoint.
Keep existing `bytedesk.upload.security.*` limits when editing the file.

For Docker, set `BYTEDESK_UPLOAD_URL=https://support.example.com` in `.env`.
The current Compose file fixes `BYTEDESK_UPLOAD_DIR=/app/uploads`; changing it in `.env` alone has no effect.
To use a host directory, replace `upload_data:/app/uploads` in the application's Compose volumes with
`/data/bytedesk/uploads:/app/uploads`, preserve other mounts, and ensure the container user can write there.
Back up and copy existing files before replacing the volume mount.

## Switch Local to MinIO or RustFS with Docker

Run commands from `deploy/docker`. Edit the existing `.env`; do not overwrite it with the example.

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

The examples above contain placeholders, not working credentials. Replace every occurrence before use:

| Placeholder | Meaning | Replace with |
| --- | --- | --- |
| `REPLACE_WITH_ACCESS` | S3 access key (a username-like identifier) | The storage account's access key: `MINIO_ROOT_USER` for MinIO, `RUSTFS_ACCESS_KEY` for RustFS |
| `REPLACE_WITH_STRONG_SECRET` | S3 secret key (the account password) | The storage account's secret key: `MINIO_ROOT_PASSWORD` for MinIO, `RUSTFS_SECRET_KEY` for RustFS |
| `https://storage.example.com` | S3 API endpoint placeholder | A real S3 API address reachable by both the application and browsers |
| `https://support.example.com` | Application base URL placeholder | Your deployment's externally reachable application URL |

The application-side keys (`BYTEDESK_STORAGE_ACCESS_KEY` / `BYTEDESK_STORAGE_SECRET_KEY`, or
`bytedesk.storage.access-key` / `bytedesk.storage.secret-key`) must equal the storage service pair; they are not
inherited automatically. Use a custom identifier of at least 3 characters as the access key (not a real username or
email) and a strong random secret of at least 8 characters, for example generated with `openssl rand -base64 24`.
Test defaults (MinIO `minioadmin` / `minioadmin123`, RustFS `rustfsadmin` / `rustfsadmin`) are for local evaluation
only; change them in production. Retain your existing database/MQ keywords when using a non-default stack.
Both services map API port `19000` and console port `19001`; do not start both together.
See [MinIO](./minio.md) and [RustFS](./rustfs.md) for component details.

:::warning Endpoint and access policy
Configure DNS/TLS and an S3 API reverse proxy before using `https://storage.example.com`, or use a server address
reachable by both the application and browsers. The same endpoint generates returned file URLs.
Docker names such as `bytedesk-minio:9000` or `bytedesk-rustfs:9000` usually work only inside Docker.
Do not use the console port as the endpoint. Public read allows anonymous downloads: enable it only when appropriate.
Setting `public-read=false` skips configuring a public policy and returns expiring presigned URLs (up to 7 days);
it does not remove existing public bucket permissions. Review long-term file references and do not rewrite signed URL hosts.
:::

## Switch When Running from Source

In the active `upload.properties`, retain existing upload settings and add or update:

```properties
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=https://storage.example.com
bytedesk.storage.access-key=REPLACE_WITH_ACCESS
bytedesk.storage.secret-key=REPLACE_WITH_STRONG_SECRET
bytedesk.storage.bucket-name=bytedesk
bytedesk.storage.region=us-east-1
bytedesk.storage.public-read=true
```

Use the selected backend's address and credentials. Only same-host tests should use `http://127.0.0.1:19000`.
**Select the storage backend only with `bytedesk.storage.provider`: `local` for disk, `s3` for S3-compatible storage.**
The upload path selects S3 only when `storage.provider=s3`. All settings come from `storage.*`; there is no fallback.

Production reads storage settings only from external `./config/prod/upload.properties`.
Old files and old configuration keys are no longer supported. Before upgrading, migrate storage values to `storage.*`
in `upload.properties`, including an explicit `storage.provider=s3` when object storage is required.

## Apply, Verify, and Switch Back

- Source: restart after editing external configuration; rebuild and restart for classpath configuration.
- Docker: rerun the matching `./start.sh ...` command to update containers. `docker restart` does not update environment variables.
  Shell exports override `.env`; do not manually maintain generated `.env.app`.
- Upload an image and attachment, confirm the new objects in the bucket or files in the local directory,
  and open returned URLs in an actual user browser. Startup success alone is insufficient.

To return to local storage, set `BYTEDESK_STORAGE_PROVIDER=local` in Docker,
or `bytedesk.storage.provider=local` for source runs.
Check the local directory and URL, then apply and verify again. Existing object storage containers are not automatically stopped.

:::caution Historical files
Changing paths or backends affects new uploads only. It does not copy files, rewrite database URLs, or migrate chat/knowledge-base references.
Back up configuration, database, and storage before migration. Preserve old files and serving endpoints until historical links are verified.
Do not remove data volumes with `down -v`. Rolling back does not copy S3 objects back to local disk.
:::
