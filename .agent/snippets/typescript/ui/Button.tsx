/**
 * Button — Primary / Secondary / Tertiary / Danger の4階層ボタン
 *
 * 設計原則（Refactoring UI + ui-design + ux-psychology）:
 * - Primary は 1 画面に 1〜2 個に制限（Von Restorff Effect: 強調は 1-2 箇所に限定）
 * - padding で高さを制御（height 固定しない）
 * - 水平 : 垂直 = 2〜3 : 1 の比率
 * - Fitts's Law: 全インタラクティブ要素 min-h-[44px] 以上（sm サイズも含む）
 * - Doherty Threshold: aria-busy + スピナーで 400ms 以内の即時フィードバック
 * - prefers-reduced-motion: animate-spin motion-reduce:animate-none で統一
 * - focus-visible:ring-2 focus-visible:ring-offset-2 でキーボードナビゲーション対応
 *
 * デザイントークン（front-design / ui-design）:
 * - Primary: blue-600/700/800, focus ring blue-500
 * - Danger: red-600/700/800, focus ring red-500
 * - 影: shadow-sm（ボタン標準）、WCAG AA コントラスト確保（4.5:1 以上）
 * - AI slop 回避: 紫→青グラデーション等の汎用スタイルを使用しない
 */

import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react";

type Variant = "primary" | "secondary" | "tertiary" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  /** ボタンテキスト前に表示するアイコン */
  leadingIcon?: ReactNode;
  /** ボタンテキスト後に表示するアイコン */
  trailingIcon?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 focus-visible:ring-blue-500",
  secondary:
    "border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 active:bg-blue-100 focus-visible:ring-blue-500",
  tertiary:
    "text-blue-600 bg-transparent hover:bg-blue-50 active:bg-blue-100 focus-visible:ring-blue-500",
  danger:
    "bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500",
};

// Fitts's Law: 全サイズで min-h-[44px] 以上を確保
const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2.5 text-sm rounded min-h-[44px] min-w-[44px]",
  md: "px-6 py-3 text-base rounded-md min-h-[44px] min-w-[44px]",
  lg: "px-8 py-4 text-lg rounded-lg min-h-[48px] min-w-[44px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled,
      children,
      className = "",
      leadingIcon,
      trailingIcon,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-busy={loading}
        className={[
          "inline-flex items-center justify-center gap-2 font-semibold",
          "transition-colors duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth ? "w-full" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {/* Doherty Threshold: ローディング中は即時フィードバック（スピナー表示） */}
        {loading && (
          <svg
            className="animate-spin motion-reduce:animate-none h-4 w-4 flex-shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              className="opacity-25"
            />
            <path
              fill="currentColor"
              className="opacity-75"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!loading && leadingIcon && (
          <span className="flex-shrink-0" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        {children}
        {trailingIcon && (
          <span className="flex-shrink-0" aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

// 使用例:
// <Button variant="primary">送信</Button>
// <Button variant="danger" size="sm">削除</Button>
// <Button variant="secondary" loading>処理中...</Button>
// <Button variant="primary" leadingIcon={<PlusIcon className="h-4 w-4" />}>追加</Button>
// <Button variant="tertiary" trailingIcon={<ArrowRightIcon className="h-4 w-4" />}>詳細を見る</Button>
