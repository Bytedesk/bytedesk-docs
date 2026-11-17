---
title: 升級文檔
sidebar_label: 升級文檔
sidebar_position: 9.5
description: 微語升級指南與變更日誌
---

## 從1.x升級到2.x

首先升級docker鏡像到1.9.6版本，然後再升級docker鏡像到最新2.x版本

## 從2.x升級到4.x 或 從3.x升級到4.x

1. 先升級到 bytedesk docker 鏡像 到3.x最新版本：3.4.0，並啟動
2. 停止伺服器所有鏡像運行，然後升級 elasticsearch docker 鏡像到 9.4.2，參考 [elasticsearch](./deploy/depend/elasticsearch.md)
3. 再升級 bytedesk docker 鏡像到最新4.0.0版本，啟動所有鏡像

## 從4.x升級到5.x

首先升級docker鏡像到4.9.9版本，然後再升級docker鏡像到最新5.x版本
