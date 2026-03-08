/**
 * Callout — 強調ブロック / ハイライトボックス
 *
 * 設計原則（Refactoring UI §6 アラート / §3-3 アクセントボーダー）:
 * - Alert とは異なり、ページ内の注目情報を強調するブロック
 * - 左アクセントボーダー + ソフト背景で視覚的に際立たせる
 * - アイコン + タイトル + 本文の構造化コンテンツ
 *
 * 深度: フラット（インラインコンテンツ）、影なし
 */

import { ReactNode } from "react";

type CalloutVariant = "note" | "tip" | "important" | "warning" | "caution";

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const variantConfig: Record<
  CalloutVariant,
  { bg: string; border: string; icon: string; iconColor: string; titleColor: string }
> = {
  note: {
    bg: "bg-blue-50/80",
    border: "border-l-4 border-blue-500",
    icon: "📝",
    iconColor: "text-blue-600",
    titleColor: "text-blue-800",
  },
  tip: {
    bg: "bg-green-50/80",
    border: "border-l-4 border-green-500",
    icon: "💡",
    iconColor: "text-green-600",
    titleColor: "text-green-800",
  },
  important: {
    bg: "bg-purple-50/80",
    border: "border-l-4 border-purple-500",
    icon: "⚡",
    iconColor: "text-purple-600",
    titleColor: "text-purple-800",
  },
  warning: {
    bg: "bg-yellow-50/80",
    border: "border-l-4 border-yellow-500",
    icon: "⚠️",
    iconColor: "text-yellow-600",
    titleColor: "text-yellow-800",
  },
  caution: {
    bg: "bg-red-50/80",
    border: "border-l-4 border-red-500",
    icon: "🚨",
    iconColor: "text-red-600",
    titleColor: "text-red-800",
  },
};

export function Callout({
  variant = "note",
  title,
  children,
  className = "",
}: CalloutProps) {
  const config = variantConfig[variant];
  const defaultTitle: Record<CalloutVariant, string> = {
    note: "Note",
    tip: "Tip",
    important: "Important",
    warning: "Warning",
    caution: "Caution",
  };

  const displayTitle = title ?? defaultTitle[variant];

  return (
    <div
      className={[
        "rounded-r-lg p-4",
        config.bg,
        config.border,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 text-base" aria-hidden="true">
          {config.icon}
        </span>
        <div className="flex-1 min-w-0">
          <p className={["text-sm font-semibold", config.titleColor].join(" ")}>
            {displayTitle}
          </p>
          <div className="mt-1 text-sm text-slate-700 leading-relaxed [&>p]:mt-2 [&>p:first-child]:mt-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

// 使用例:
// <Callout variant="tip" title="パフォーマンスのコツ">
//   useMemo は計算コストが高い場合にのみ使用してください。
// </Callout>
//
// <Callout variant="warning">
//   この操作は取り消せません。慎重に実行してください。
// </Callout>
//
// <Callout variant="note">
//   TypeScript 5.0 以降では decorators が標準サポートされています。
// </Callout>
