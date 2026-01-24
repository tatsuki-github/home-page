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
} as const;

