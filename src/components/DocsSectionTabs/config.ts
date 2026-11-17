/**
 * 文档分区 Tab 分组配置（DeepSeek / Mintlify 风格）。
 *
 * 顶层侧边栏目录数量较多（20+），直接平铺为 Tab 会过长。
 * 此处将顶层分区归并为少量主分区，每个 Tab 对应一组顶层分区：
 * - 点击 Tab 跳转到该组第一个分区的落地页；
 * - 处于该组内文档时，左侧侧边栏只显示该组的顶层分区。
 *
 * Tab 默认完整展开；窗口宽度不足时，溢出的 Tab 由组件折叠进“更多”下拉
 * （见 DocsSectionTabs/index.tsx），无需在此配置。
 *
 * sections 键的取值：
 * - 目录型分区：docs/ 下的目录名（如 docs/development -> 'development'）；
 * - 根目录独立文档：其 docId（如 docs/intro.md -> 'intro'）。
 *
 * 未列入任何分组的顶层分区保持现状：侧边栏不做过滤、Tab 不高亮。
 */
export type DocsSectionGroup = {
  /** 分组唯一标识，同时用于 i18n 翻译键 theme.docs.sectionTabs.<key> */
  key: string;
  /** 默认标签（英文）；实际展示经 translate() 本地化 */
  label: string;
  /** 分组包含的顶层分区键（按优先级排序，首个有落地页的分区作为 Tab 落地页） */
  sections: string[];
};

export const docsSectionGroups: DocsSectionGroup[] = [
  {
    key: 'manual',
    label: 'User Manual',
    sections: ['intro', 'manual'],
  },
  {
    key: 'development',
    label: 'Developer Guide',
    sections: [
      'development',
      'integration',
      'provider',
      'channel',
      'modules',
      'plugins',
      'agents',
    ],
  },
  {
    key: 'deploy',
    label: 'Deploy & Ops',
    sections: ['deploy', 'ops-monitoring', 'performance'],
  },
  {
    key: 'solution',
    label: 'Solutions',
    sections: ['solution', 'compare', 'digital-human-service'],
  },
  {
    key: 'voice',
    label: 'Voice & Video',
    sections: ['callcenter', 'webrtc', 'meet'],
  },
  {
    key: 'office',
    label: 'Weiyu Docs',
    sections: ['office'],
  },
  {
    key: 'todo',
    label: 'Weiyu Todo',
    sections: ['todo'],
  },
  {
    key: 'kanban',
    label: 'Weiyu Kanban',
    sections: ['kanban'],
  },
  {
    key: 'disk',
    label: 'Weiyu Drive',
    sections: ['disk'],
  },
  {
    key: 'assistant',
    label: 'Weiyu Assistant',
    sections: ['assistant'],
  },
  {
    key: 'payment',
    label: 'Pricing',
    sections: ['payment', 'price'],
  },
  {
    key: 'faq',
    label: 'FAQ',
    sections: ['faq', 'change_log'],
  },
  {
    key: 'xinchuang',
    label: 'XinChuang',
    sections: ['xinchuang'],
  },
];
