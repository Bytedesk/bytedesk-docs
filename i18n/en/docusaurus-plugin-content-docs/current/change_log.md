---
title: Change Log
sidebar_label: Change Log
sidebar_position: 9.5
description: Weiyu upgrade guide and change log
---

## Upgrade from 1.x to 2.x

First upgrade the docker image to version 1.9.6, then upgrade the docker image to the latest 2.x version

## Upgrade from 2.x to 4.x or from 3.x to 4.x

1. First upgrade the bytedesk docker image to the latest 3.x version: 3.4.0, and start it
2. Stop all docker images running on the server, then upgrade the elasticsearch docker image to 9.4.2, see [elasticsearch](./deploy/depend/elasticsearch.md)
3. Then upgrade the bytedesk docker image to the latest 4.0.0 version, and start all images

## Upgrade from 4.x to 5.x

First upgrade the docker image to version 4.9.9, then upgrade the docker image to the latest 5.x version
