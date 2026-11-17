---
title: Weiyu Drive Intro
sidebar_label: Weiyu Drive Intro
sidebar_position: 1
description: Introduction to the Weiyu Drive module — a private enterprise file store with sharing, permissions, and AI file understanding
---

<!-- markdownlint-disable MD025 -->

# Weiyu Drive

Weiyu Drive is the file storage module of the Weiyu collaboration platform. It gives the whole organization **one private place for files**: upload, organize, preview, share, and find them again — with the same permissions model and the same AI assistant as the rest of Weiyu.

In short: **your own enterprise drive — no third-party cloud, no data leaving your network.**

:::tip Module note
Weiyu Drive is under continuous development; some capabilities ship in stages. Items marked "planned" are on the roadmap.
:::

## 📁 Files and folders

- **Folder tree** — organize by department, project, or customer, as deep as you need.
- **Drag-and-drop upload** — drop files or folders; large uploads resume after a network drop (planned).
- **Batch operations** — move, copy, rename, download, and delete in bulk.
- **Version history** — keep previous versions of a file and roll back (planned).
- **Recycle bin** — deleted files stay recoverable for a retention window (planned).
- **Tags and search** — find by name, type, owner, or tag.

## 👀 Preview without downloading

- Images, PDF, and plain text open in the browser.
- Office documents (Word / Excel / PowerPoint) and Markdown preview in place.
- Audio and video play directly, so a support recording can be checked without a download.

## 🔗 Sharing

- **Share links** — send a link with an optional password and expiry date (planned).
- **Internal sharing** — share with a member, department, or group; permission follows the organization structure.
- **Permission levels** — view, edit, and manage, per file or folder.
- **External collaboration** (planned) — controlled sharing outside the organization, with a full access log.

## 🔐 Security and storage

- **Private deployment** — files live on your own server; nothing is uploaded to a public cloud.
- **Pluggable storage** — local disk, MinIO, RustFS, or any S3-compatible object store; Alibaba Cloud OSS and Qiniu are planned.
- **Access control** — the same roles and permissions as the rest of Weiyu, scoped per folder.
- **Audit trail** (planned) — who uploaded, downloaded, shared, or deleted a file, and when.
- **Watermark and encryption** (planned) — protect sensitive documents shared outside the team.

## 🤖 What the AI assistant can do

- **Summarize a document** — upload a long report and ask for the key points.
- **Answer questions about files** — "what does this contract say about renewal?" grounded in the stored file.
- **Find the right file** — describe what you need in plain language and let the AI search by content, not just by name.
- **Understand images and scans** — OCR and describe screenshots, scanned contracts, and photos (planned).
- **Organize suggestions** — propose folders and tags for a messy batch of uploads (planned).

## 🔗 Works with the rest of Weiyu

- **IM** — files sent in a chat can be saved to the drive in one click.
- **Tickets** — attachments stay with the ticket and are stored in the drive.
- **Weiyu Docs** — documents created in Weiyu Docs are saved to and opened from the drive.
- **Knowledge base** — feed drive folders into the knowledge base for retrieval.

## 🗺️ Roadmap

1. **File basics** — upload, folders, preview, sharing, and permissions.
2. **Lifecycle** — version history, recycle bin, quotas, and audit logs.
3. **Storage backends** — object storage options including OSS and Qiniu, plus migration between backends.
4. **AI on files** — content search, summarization, Q&A, and image understanding.

## 📱 Platforms

Web and desktop (Windows / macOS / Linux); mobile access is planned.

## ❓ FAQ

**Is my data stored in a public cloud?**

No. Weiyu Drive is part of the privately deployed platform: files stay on your server or in the object storage you configure.

**Can we use our existing object storage?**

Yes. Local disk, MinIO, RustFS, and S3-compatible storage are supported; more providers are on the roadmap.

**How is it different from the attachment storage in chat?**

Chat attachments are tied to a conversation. The drive is a standalone, permissioned file space that chat, tickets, and documents can all reference.

**Does AI see every file?**

No. Content is only sent to a model provider when you explicitly ask an AI feature about a specific file.

## 📌 Tips

- Give each department a top-level folder and keep sharing links short-lived.
- Use tags for cross-cutting cases (customer name, contract year) instead of duplicating folders.
- Check the audit log before an external review.
