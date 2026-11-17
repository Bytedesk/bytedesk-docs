---
sidebar_label: RustFS
sidebar_position: 9
---

# RustFS Object Storage

:::tip System requirements

- OS: Ubuntu 22.04 LTS / CentOS 8 / Windows Server 2019
- Recommended server spec: 2 cores, 4GB RAM, 50GB storage
- Network: HTTP/HTTPS access enabled
:::

:::info Third-party component
The instructions below are for reference only. For exact configuration and usage, see the [RustFS official docs](https://docs.rustfs.com/).
:::

[RustFS](https://github.com/rustfs/rustfs) is a high-performance distributed object storage written in Rust, licensed under Apache 2.0 and 100% S3 protocol compatible. With the MinIO repository archived and moving to closed source/AGPL, RustFS is its open-source successor: same port layout (API 9000 / Console 9001), same path-style URLs. The bytedesk app talks to it through the standard S3 client with **zero code changes** — bucket creation, public-read policy, upload/download, presigned URLs have all been verified end-to-end.

For feature-level usage, see [RustFS Object Storage](../../development/rustfs.md). This page covers deployment and configuration enablement.

## Deploy with Docker

RustFS ships as an independent compose file (`deploy/docker/compose/compose-rustfs.yaml`) and is enabled via the `rustfs` keyword:

```bash
cd deploy/docker

# With middleware (source-run development)
./start.sh middleware rustfs

# Or with the full app stack
./start.sh all rustfs

# Stop / remove
./stop.sh stop all rustfs
./stop.sh down all rustfs
```

After startup:

| Endpoint | Address | Notes |
| --- | --- | --- |
| RustFS Console | `http://127.0.0.1:19001` | Sign in with `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` from `.env` |
| S3 API | `http://127.0.0.1:19000` | Health check: `/minio/health/live` (MinIO-compatible alias) |

:::warning Port conflict with MinIO
RustFS and MinIO share the same host ports (19000/19001) and **cannot run at the same time**. Run `docker stop minio-bytedesk` before switching.
:::

### Credentials

- Defaults are `rustfsadmin` / `rustfsadmin` (access and secret are identical) — **change them in production** via `.env`:

```bash
# deploy/docker/.env
RUSTFS_ACCESS_KEY=<your-access-key>
RUSTFS_SECRET_KEY=<your-secret-key>
```

- Constraints: access key 5–20 chars, secret key 8–40 chars, alphanumeric recommended (special characters may break authentication)
- The container runs as a non-root user (uid 10001); data lives in the named volume `bytedesk_rustfs_data`. Bind-mounted host directories need `chown 10001`

## Enable object storage in properties (step by step)

Starting the RustFS container alone does **not** change upload behavior — the app falls back to local disk storage until the switch below is enabled.

### Option 1: Docker deployment (via `.env`)

```bash
# deploy/docker/.env — recommended `BYTEDESK_STORAGE_*` namespace
BYTEDESK_STORAGE_PROVIDER=s3
BYTEDESK_STORAGE_ENDPOINT=http://bytedesk-rustfs:9000
BYTEDESK_STORAGE_ACCESS_KEY=rustfsadmin
BYTEDESK_STORAGE_SECRET_KEY=rustfsadmin
BYTEDESK_STORAGE_BUCKET_NAME=bytedesk
```

Then recreate the app container (`./stop.sh down all && ./start.sh all rustfs`).


### Option 2: Source run (via properties files)

Edit `starter/src/main/resources/properties/<profile>/upload.properties` (e.g. `properties/local/upload.properties`):

```properties
# S3 storage configuration
bytedesk.storage.provider=s3
bytedesk.storage.endpoint=http://127.0.0.1:19000
bytedesk.storage.access-key=rustfsadmin
bytedesk.storage.secret-key=rustfsadmin
bytedesk.storage.bucket-name=bytedesk

# Optional: private-bucket mode (skip public-read policy, use presigned URLs)
# bytedesk.storage.public-read=false
# bytedesk.storage.presigned-expiry-days=7   # SigV4 protocol caps at 7
```

Restart the app; on startup it automatically creates the bucket (default `bytedesk`) and applies a public-read policy. If policy application fails (backend incompatibility), a warning is logged and you can either set `public-read=false` or configure anonymous access via the RustFS console / `rc anonymous`.

:::note Storage selection
Only `bytedesk.storage.provider=s3` enables S3. All connection settings come from `bytedesk.storage.*`; there is no legacy fallback.
:::

## Migrating from MinIO

1. Stop MinIO: `docker stop minio-bytedesk`
2. Start RustFS: `./start.sh all rustfs`
3. Migrate existing data with `rc mirror` (rustfs-cli, Tier 1 support) or `mc mirror` (MinIO client, Tier 2 support)
4. Point the app endpoint to `http://bytedesk-rustfs:9000` and restart

See [deploy/docker/readme/readme.rustfs.md](https://github.com/Bytedesk/bytedesk/blob/main/deploy/docker/readme/readme.rustfs.md) for full details.
