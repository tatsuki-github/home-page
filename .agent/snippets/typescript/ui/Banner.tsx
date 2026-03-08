/**
 * Banner — ページ上部 / 下部のバナー通知
 *
 * 設計原則（Refactoring UI §6 アラート / §3-3 仕上げ）:
 * - 全幅バナーでページ上部に重要情報を表示
 * - セマンティックカラーで種別を明示
 * - アクションボタン + 閉じるボタン付き
 *
 * 深度: フラット（バー形状）、sticky 時 z-50 で前面
 */

import { ReactNode } from "react";

type BannerVariant = "info" | "success" | "warning" | "error" | "neutral";

interface BannerProps {
  variant?: BannerVariant;
  children: ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  onDismiss?: () => void;
  sticky?: boolean;
  className?: string;
}

const variantClasses: Record<
  BannerVariant,
  { bg: string; text: string; actionBg: string; actionText: string }
> = {
  info: {
    bg: "bg-blue-600",
    text: "text-white",
    actionBg: "bg-blue-700 hover:bg-blue-800",
    actionText: "text-white",
  },
  success: {
    bg: "bg-green-600",
    text: "text-white",
    actionBg: "bg-green-700 hover:bg-green-800",
    actionText: "text-white",
  },
  warning: {
    bg: "bg-yellow-500",
    text: "text-yellow-950",
    actionBg: "bg-yellow-600 hover:bg-yellow-700",
    actionText: "text-yellow-950",
  },
  error: {
    bg: "bg-red-600",
    text: "text-white",
    actionBg: "bg-red-700 hover:bg-red-800",
    actionText: "text-white",
  },
  neutral: {
    bg: "bg-slate-800",
    text: "text-white",
    actionBg: "bg-slate-700 hover:bg-slate-600",
    actionText: "text-white",
  },
};

export function Banner({
  variant = "info",
  children,
  action,
  onDismiss,
  sticky = false,
  className = "",
}: BannerProps) {
  const config = variantClasses[variant];

  return (
    <div
      role={variant === "error" || variant === "warning" ? "alert" : "status"}
      className={[
        "flex items-center justify-center gap-x-4 px-4 py-3",
        config.bg,
        config.text,
        sticky ? "sticky top-0 z-50" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* メッセージ */}
      <p className="text-sm font-medium leading-6 flex-1 text-center">
        {children}
      </p>

      {/* アクションボタン */}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={[
            "flex-shrink-0 rounded-md px-3 py-1 text-xs font-semibold",
            "transition-colors duration-150",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
            config.actionBg,
            config.actionText,
          ].join(" ")}
        >
          {action.label}
        </button>
      )}

      {/* 閉じるボタン */}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="閉じる"
          className="flex-shrink-0 rounded-md p-1 opacity-70 hover:opacity-100 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

// 使用例:
// const [showBanner, setShowBanner] = useState(true);
// {showBanner && (
//   <Banner
//     variant="info"
//     action={{ label: "詳しく見る", onClick: () => navigate("/release-notes") }}
//     onDismiss={() => setShowBanner(false)}
//     sticky
//   >
//     🎉 新バージョン v2.0 がリリースされました！
//   </Banner>
// )}
