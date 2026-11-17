import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import {translate} from '@docusaurus/Translate';
import type {DocsSectionTab, Props} from './types';

export type {DocsSectionTab} from './types';

/** 单个 Tab 链接。 */
function SectionTabLink({
  tab,
  isActive,
}: {
  tab: DocsSectionTab;
  isActive: boolean;
}) {
  return (
    <Link
      to={tab.href}
      role="tab"
      aria-selected={isActive}
      className={clsx(
        'docs-section-tabs__link',
        isActive && 'docs-section-tabs__link--active',
      )}>
      {tab.label}
    </Link>
  );
}

/**
 * 文档分区横向 Tab 条（Mintlify / DeepSeek 风格）。
 *
 * 宽度足够时完整展开所有分区 Tab；容器宽度不足时，
 * 溢出的 Tab 依次折叠进右侧「更多」下拉菜单。
 *
 * 实现：始终渲染一个隐藏的「测量列表」承载全部 Tab（与可见列表同构），
 * 可见数量由测量结果纯计算得出，与当前渲染状态解耦，
 * 避免折叠后测不到未渲染项、以及「更多」按钮占宽导致的收敛震荡。
 */
export default function DocsSectionTabs({tabs, activeId, className}: Props) {
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const measureRef = useRef<HTMLUListElement>(null);
  const moreRef = useRef<HTMLLIElement>(null);

  const [visibleCount, setVisibleCount] = useState(tabs.length);

  useEffect(() => {
    const list = listRef.current;
    const measure = measureRef.current;
    if (!list || !measure) {
      return undefined;
    }

    const compute = () => {
      const widths = Array.from(measure.children).map(
        (item) => (item as HTMLElement).offsetWidth,
      );
      // 可见列表铺满容器内容区，其 clientWidth 即可用宽度
      const availableWidth = list.clientWidth;
      const total = widths.reduce((sum, w) => sum + w, 0);
      if (total <= availableWidth) {
        setVisibleCount(tabs.length);
        return;
      }
      // 有溢出：「更多」按钮占宽后能放下几个 Tab
      const moreWidth = moreRef.current?.offsetWidth ?? 76;
      const available = availableWidth - moreWidth;
      let used = 0;
      let count = 0;
      for (const w of widths) {
        if (used + w > available) {
          break;
        }
        used += w;
        count += 1;
      }
      // 至少显示一个；有溢出时「更多」至少收纳一项
      setVisibleCount(Math.max(1, Math.min(count, tabs.length - 1)));
    };

    compute();
    // 「更多」按钮首帧未渲染时用的是估算宽度，下一帧用实测宽度再收敛一次
    const raf = requestAnimationFrame(compute);
    const observer = new ResizeObserver(() => {
      compute();
      requestAnimationFrame(compute);
    });
    observer.observe(list);
    // 字体加载完成后文本宽度变化，重算
    document.fonts?.ready.then(compute).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [tabs]);

  const visibleTabs = tabs.slice(0, visibleCount);
  const overflowTabs = tabs.slice(visibleCount);
  // 激活项若被折叠，提到「更多」菜单顶部方便发现
  const orderedOverflow = [
    ...overflowTabs.filter((t) => t.id === activeId),
    ...overflowTabs.filter((t) => t.id !== activeId),
  ];

  if (!tabs.length) {
    return null;
  }

  return (
    <nav
      ref={navRef}
      aria-label="Docs sections"
      className={clsx('docs-section-tabs', className)}>
      {/* 隐藏测量列表：与可见列表同构，仅供宽度计算 */}
      <ul
        ref={measureRef}
        className="docs-section-tabs__measure"
        aria-hidden="true">
        {tabs.map((tab) => (
          <li key={tab.id} className="docs-section-tabs__item">
            <span className="docs-section-tabs__link">{tab.label}</span>
          </li>
        ))}
      </ul>
      <ul ref={listRef} className="docs-section-tabs__list" role="tablist">
        {visibleTabs.map((tab) => (
          <li
            key={tab.id}
            role="presentation"
            className="docs-section-tabs__item">
            <SectionTabLink tab={tab} isActive={tab.id === activeId} />
          </li>
        ))}
        {orderedOverflow.length > 0 && (
          <li
            ref={moreRef}
            role="presentation"
            className={clsx(
              'docs-section-tabs__item',
              'docs-section-tabs__more',
              orderedOverflow.some((t) => t.id === activeId) &&
                'docs-section-tabs__more--active',
            )}>
            <button
              type="button"
              className="docs-section-tabs__more-button"
              aria-haspopup="menu"
              aria-expanded="false">
              {translate({
                id: 'theme.docs.sectionTabs.more',
                message: 'More',
              })}
              <span
                className="docs-section-tabs__more-caret"
                aria-hidden="true"
              />
            </button>
            <ul className="docs-section-tabs__more-menu" role="menu">
              {orderedOverflow.map((tab) => (
                <li key={tab.id} role="presentation">
                  <Link
                    to={tab.href}
                    role="menuitem"
                    className={clsx(
                      'docs-section-tabs__more-link',
                      tab.id === activeId &&
                        'docs-section-tabs__more-link--active',
                    )}>
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        )}
      </ul>
    </nav>
  );
}
