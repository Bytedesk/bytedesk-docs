/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {type ReactNode, useMemo, useState} from 'react';
import {
  useAllDocsData,
  useDocsSidebar,
} from '@docusaurus/plugin-content-docs/client';
import {useLocation} from '@docusaurus/router';
import {translate} from '@docusaurus/Translate';
import BackToTopButton from '@theme/BackToTopButton';
import DocRootLayoutSidebar from '@theme/DocRoot/Layout/Sidebar';
import DocRootLayoutMain from '@theme/DocRoot/Layout/Main';
import type {Props} from '@theme/DocRoot/Layout';
import DocsSectionTabs, {
  type DocsSectionTab,
} from '../../../components/DocsSectionTabs';
import {docsSectionGroups} from '../../../components/DocsSectionTabs/config';

import styles from './styles.module.css';

type SidebarItem = {
  type: string;
  label?: string;
  href?: string;
  items?: SidebarItem[];
};

/** 顶层分区运行时视图：目录键 + 落地链接 + 原始侧边栏子树。 */
type TopSection = {
  key: string;
  href: string;
  item: SidebarItem;
  tabKey: string | null;
};

type DocRecord = {id: string; path: string};

function buildPathToDocId(allDocs: Record<string, {versions?: {docs?: DocRecord[]}[]}>) {
  const map = new Map<string, string>();
  Object.values(allDocs).forEach((pluginData) => {
    pluginData.versions?.forEach((version) => {
      version.docs?.forEach((doc) => map.set(doc.path, doc.id));
    });
  });
  return map;
}

/**
 * 由页面路径推导分区键：docId 首段即目录名（跨语言稳定）。
 * 分类索引页 docId 形如 /category/xxx，无法推导，返回 null。
 */
function sectionKeyOf(
  path: string | undefined,
  pathToDocId: Map<string, string>,
): string | null {
  if (!path) {
    return null;
  }
  const id = pathToDocId.get(path);
  if (!id || id.startsWith('/category/')) {
    return null;
  }
  return id.split('/')[0] || null;
}

/** 顶层项目自身的键失效时，取首个可推导键的后代。 */
function topSectionKey(
  item: SidebarItem,
  pathToDocId: Map<string, string>,
): string | null {
  const own = sectionKeyOf(item.href, pathToDocId);
  if (own) {
    return own;
  }
  for (const child of item.items ?? []) {
    const key = topSectionKey(child, pathToDocId);
    if (key) {
      return key;
    }
  }
  return null;
}

function toTopSections(
  items: SidebarItem[],
  pathToDocId: Map<string, string>,
): TopSection[] {
  return items
    .map((item) => ({
      key: topSectionKey(item, pathToDocId),
      href: item.href ?? '',
      item,
      tabKey: null,
    }))
    .filter((section): section is TopSection & {key: string} =>
      Boolean(section.key),
    )
    .map((section) => section as TopSection);
}

/**
 * 按分组配置归并分区：确定每个分区的 Tab 归属，
 * 并为每个分组取首个有落地页的分区作为 Tab 落地页。
 */
function toGroupedTabs(sections: TopSection[]): DocsSectionTab[] {
  const byKey = new Map(sections.map((section) => [section.key, section]));
  const tabs: DocsSectionTab[] = [];
  for (const group of docsSectionGroups) {
    let landing: TopSection | null = null;
    for (const key of group.sections) {
      const section = byKey.get(key);
      if (!section) {
        continue;
      }
      section.tabKey = group.key;
      if (!landing && section.href) {
        landing = section;
      }
    }
    if (landing) {
      tabs.push({
        id: group.key,
        label: translate({
          id: `theme.docs.sectionTabs.${group.key}`,
          message: group.label,
        }),
        href: landing.href,
      });
    }
  }
  return tabs;
}

export default function DocRootLayout({children}: Props): ReactNode {
  const sidebar = useDocsSidebar();
  const [hiddenSidebarContainer, setHiddenSidebarContainer] = useState(false);
  const {pathname} = useLocation();
  const allDocsData = useAllDocsData();

  const pathToDocId = useMemo(
    () => buildPathToDocId(allDocsData as any),
    [allDocsData],
  );
  const items = (sidebar?.items ?? []) as SidebarItem[];
  const sections = useMemo(
    () => toTopSections(items, pathToDocId),
    [items, pathToDocId],
  );
  const tabs = useMemo(() => toGroupedTabs(sections), [sections]);

  // 当前分区：文档页直接由 docId 首段推导；分类索引页回退到 href 精确匹配
  const activeKey =
    sectionKeyOf(pathname, pathToDocId) ??
    sections.find((section) => section.href === pathname)?.key ??
    null;
  const activeGroup = activeKey
    ? docsSectionGroups.find((group) => group.sections.includes(activeKey))
    : undefined;

  // 激活分组时，侧边栏仅显示该分组覆盖的顶层分区（Mintlify/DeepSeek 交互）
  const visibleItems = useMemo(() => {
    if (!activeGroup) {
      return items;
    }
    const keys = new Set(activeGroup.sections);
    const filtered = sections
      .filter((section) => keys.has(section.key))
      .map((section) => section.item);
    return filtered.length ? filtered : items;
  }, [activeGroup, items, sections]);

  const activeTabId = activeGroup?.key ?? null;

  return (
    <div className={styles.docsWrapper}>
      <DocsSectionTabs tabs={tabs} activeId={activeTabId} />
      <div className={styles.docRoot}>
        {sidebar && (
          <DocRootLayoutSidebar
            sidebar={visibleItems as any}
            hiddenSidebarContainer={hiddenSidebarContainer}
            setHiddenSidebarContainer={setHiddenSidebarContainer}
          />
        )}
        <DocRootLayoutMain hiddenSidebarContainer={hiddenSidebarContainer}>
          {children}
        </DocRootLayoutMain>
      </div>
      <BackToTopButton />
    </div>
  );
}
