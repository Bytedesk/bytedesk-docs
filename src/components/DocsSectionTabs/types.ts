import type {ComponentProps} from 'react';

export type DocsSectionTab = {
  /** 分区唯一标识（取分区落地链接或标签） */
  id: string;
  /** 展示标签（跟随侧边栏多语言） */
  label: string;
  /** 分区落地页链接 */
  href: string;
};

export type Props = {
  tabs: DocsSectionTab[];
  activeId: string | null;
  className?: ComponentProps<'nav'>['className'];
};
