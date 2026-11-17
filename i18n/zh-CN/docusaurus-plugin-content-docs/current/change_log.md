---
title: 升级文档
sidebar_label: 升级文档
sidebar_position: 9.5
description: 微语升级指南与变更日志
---

## 从4.x升级到5.x

首先升级docker镜像到4.9.9版本，然后再升级docker镜像到最新5.x版本

## 从2.x升级到4.x 或 从3.x升级到4.x

1. 先升级到 bytedesk docker 镜像 到3.x最新版本：3.4.0，并启动
2. 停止服务器所有镜像运行，然后升级 elasticsearch docker 镜像到 9.4.2，参考 [elasticsearch](./deploy/depend/elasticsearch.md)
3. 再升级 bytedesk docker 镜像到最新4.0.0版本，启动所有镜像

## 从1.x升级到2.x

首先升级docker镜像到1.9.6版本，然后再升级docker镜像到最新2.x版本

## 注意

- 如果找不到阿里云镜像版本，可以直接使用docker官网镜像版本
