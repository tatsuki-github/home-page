// ─── ナビゲーション設定 ───
// Effective TypeScript 項目29, 34: タグ付きユニオンで有効な状態のみ表現
// Effective TypeScript 項目35: string より精度の高い型を使用

/** ナビゲーションアイテム: 子要素なしの単純リンク */
interface NavLeafItem {
  readonly kind: 'leaf';
  readonly href: string;
  readonly label: string;
}

/** ナビゲーションアイテム: ドロップダウン子要素付き */
interface NavParentItem {
  readonly kind: 'parent';
  readonly href: string;
  readonly label: string;
  readonly children: readonly NavLeafItem[];
}

/** タグ付きユニオン: ナビゲーションアイテム（項目29: インターフェイスのユニオン） */
type NavItem = NavLeafItem | NavParentItem;

// 項目22: カスタム型ガード（is キーワード）
function isNavParent(item: NavItem): item is NavParentItem {
  return item.kind === 'parent';
}

/** ヘッダーナビゲーション定義 */
const HEADER_NAV_ITEMS: readonly NavItem[] = [
  {
    kind: 'parent',
    href: '/runspot',
    label: 'ランスポット情報',
    children: [
      { kind: 'leaf', href: '/runspot/stadium', label: '陸上競技場' },
      { kind: 'leaf', href: '/runspot/park', label: '公園' },
      { kind: 'leaf', href: '/runspot/course', label: 'コース' },
    ],
  },
  { kind: 'leaf', href: '/article', label: 'ブログ' },
  { kind: 'leaf', href: '/links', label: 'リンク集' },
  { kind: 'leaf', href: '/withlete', label: 'Withlete' },
  { kind: 'leaf', href: '/contact', label: 'お問い合わせ' },
];

/** フッターナビゲーション定義 */
const FOOTER_NAV_ITEMS: readonly NavLeafItem[] = [
  { kind: 'leaf', href: '/runspot', label: 'ランスポット情報' },
  { kind: 'leaf', href: '/article', label: 'ブログ' },
  { kind: 'leaf', href: '/race', label: '大会情報' },
  { kind: 'leaf', href: '/links', label: 'リンク集' },
  { kind: 'leaf', href: '/withlete', label: 'Withlete' },
  { kind: 'leaf', href: '/contact', label: 'お問い合わせ' },
];

export { HEADER_NAV_ITEMS, FOOTER_NAV_ITEMS, isNavParent };
export type { NavItem, NavLeafItem, NavParentItem };

