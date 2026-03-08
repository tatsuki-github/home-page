/**
 * Alert — インフォメーション / 成功 / 警告 / エラーの4種
 *
 * 設計原則（Refactoring UI + front-design + ux-psychology）:
 * - セマンティックカラー（Green/Yellow/Red/Blue）を使用（WCAG AA 4.5:1以上）
 * - 左アクセントボーダー（border-l-4）で視覚的強調
 * - SVGアイコン + テキストで色以外にも情報を伝える（アクセシビリティ）
 * - Von Restorff Effect: セマンティックカラーで重要情報を際立たせる
 * - 倫理: ダークパターンなし（不必要な不安を煽らない配色）
 * - role="alert"（warning/error）/ role="status"（info/success）+ aria-live を適切に設定
 * - Fitts's Law: 閉じるボタン min-h/w-[44px] でタッチターゲット確保
 * - prefers-reduced-motion 対応: モーション系クラス不使用（フラット表示）
 *
 * 深度・影（ui-design Step 6）: インライン用途のため影はなし（フラット）
 */

import { ReactNode } from "react";

type AlertVariant = "info" | "success" | "warning" | "error";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}

// SVG パス定義（アイコンをサブ関数に切り出さず、メイン JSX 内でレンダリング）
// viewBox="0 0 20 20" / fill="currentColor" で Tailwind text-* カラーを継承
// aria-hidden="true" は各 <svg> に直接付与

const iconPaths: Record<AlertVariant, string> = {
  // (i) 丸囲みインフォメーション
  info: "M18 10A8 8 0 1 1 2 10a8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253l-.44 2.636A.75.75 0 0 0 9.55 14h.9a.75.75 0 0 0 .737-.887L10.75 11H11a.75.75 0 0 0 0-1.5H9Z",
  // チェックマーク（丸囲み）
  success:
    "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z",
  // 三角警告
  warning:
    "M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  // × 丸囲み
  error:
    "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z",
};

const alertConfig: Record<
  AlertVariant,
  {
    bg: string;
    border: string;
    titleColor: string;
    textColor: string;
    iconColor: string;
    role: "alert" | "status";
    ariaLive: "assertive" | "polite";
  }
> = {
  info: {
    bg: "bg-blue-50",
    border: "border-l-4 border-blue-500",
    titleColor: "text-blue-800",
    textColor: "text-blue-700",
    iconColor: "text-blue-500",
    role: "status",
    ariaLive: "polite",
  },
  success: {
    bg: "bg-green-50",
    border: "border-l-4 border-green-500",
    titleColor: "text-green-800",
    textColor: "text-green-700",
    iconColor: "text-green-500",
    role: "status",
    ariaLive: "polite",
  },
  warning: {
    bg: "bg-yellow-50",
    border: "border-l-4 border-yellow-500",
    titleColor: "text-yellow-800",
    textColor: "text-yellow-700",
    iconColor: "text-yellow-500",
    role: "alert",
    ariaLive: "assertive",
  },
  error: {
    bg: "bg-red-50",
    border: "border-l-4 border-red-500",
    titleColor: "text-red-800",
    textColor: "text-red-700",
    iconColor: "text-red-600",
    role: "alert",
    ariaLive: "assertive",
  },
};

export function Alert({
  variant = "info",
  title,
  children,
  onClose,
  className = "",
}: AlertProps) {
  const config = alertConfig[variant];

  return (
    <div
      role={config.role}
      aria-live={config.ariaLive}
      className={[
        // min-h-[44px]: Fitts's Law — インタラクティブ領域最低44px
        "flex gap-3 rounded-r-md p-4 min-h-[44px]",
        config.bg,
        config.border,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* SVGアイコン: aria-hidden="true" で読み上げ対象外 */}
      <svg
        className={`flex-shrink-0 h-5 w-5 mt-0.5 ${config.iconColor}`}
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path fillRule="evenodd" clipRule="evenodd" d={iconPaths[variant]} />
      </svg>

      <div className="flex-1 min-w-0">
        {title && (
          <p className={`font-semibold text-sm ${config.titleColor}`}>
            {title}
          </p>
        )}
        <div className={`text-sm mt-0.5 ${config.textColor}`}>{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className={[
            // Fitts's Law: タッチターゲット 44×44px 確保
            "flex-shrink-0 rounded p-1.5 -m-1.5",
            "min-h-[44px] min-w-[44px] flex items-center justify-center",
            "opacity-60 hover:opacity-100",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-current",
            // transition-opacity のみ: transform/opacity はパフォーマンス安全
            "transition-opacity duration-150",
            config.titleColor,
          ].join(" ")}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

// 使用例:
// <Alert variant="success" title="保存しました">変更内容が正常に保存されました。</Alert>
// <Alert variant="error" title="エラー" onClose={() => setError(null)}>
//   入力内容を確認してください。
// </Alert>
