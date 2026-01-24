export const NAV_ITEMS = [
  { href: '/', label: '記事一覧' },
  { href: '/admin', label: '管理画面' },
] as const;

export type NavItem = typeof NAV_ITEMS[number];

