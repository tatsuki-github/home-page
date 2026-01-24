// z-index値の定義
export const Z_INDEX = {
  header: 50,
  overlay: 60,
  mobileMenu: 70,
} as const;

// アニメーション時間（ミリ秒）
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// FABPROカラーパレット
export const COLORS = {
  green: '#69ad89',
  mintgreen: '#c6d8cf',
  darkgray: '#423f36',
  darkgrayDarker: '#2a2720',
  gray: '#a09fa0',
  mustard: '#e6bb34',
  white: '#f8faf9',
} as const;

// 共通スタイルクラス
export const COMMON_STYLES = {
  // フォーカスリング
  focusRing: 'focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent',
  // トランジション
  transition: 'transition-all duration-200',
  // ボーダー
  border: 'border-2 border-zinc-300 dark:border-zinc-700',
  // 角丸
  rounded: 'rounded-lg',
  // カードの影
  cardShadow: 'shadow-[0_4px_12px_rgba(0,0,0,0.15)]',
  // ボタンの影
  buttonShadow: 'shadow-[0_4px_12px_rgba(230,187,52,0.4)]',
  buttonShadowHover: 'hover:shadow-[0_6px_16px_rgba(230,187,52,0.5)]',
} as const;

