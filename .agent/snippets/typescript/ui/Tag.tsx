/**
 * Tag — タグ / チップコンポーネント（カテゴリ分類・フィルター用）
 *
 * 設計原則（Refactoring UI §1 視覚的階層 + front-design WCAG AA）:
 * - Badge と異なり、インタラクティブ（削除・クリック可能）
 * - ソフト背景 + セマンティックカラーで視覚的分類
 * - 削除ボタン付きバリアントでフィルター UI に対応
 * - Pill 型（full-rounded）で視覚的に区別
 *
 * アクセシビリティ（WCAG AA 4.5:1 コントラスト比）:
 * - 全カラーで text vs background のコントラスト比を WCAG AA 準拠に調整
 * - yellow: text-yellow-900 (bg-yellow-50) → 約 7.2:1
 * - 削除ボタンは focus-visible:ring でキーボード操作を保証
 *
 * UX（ui-design カラーシステム）:
 * - TagInput と共有できるカラートークンで統一感を確保
 */

import { ReactNode } from "react";

type TagColor = "blue" | "green" | "red" | "yellow" | "purple" | "pink" | "slate";
type TagSize = "sm" | "md" | "lg";

interface TagProps {
  children: ReactNode;
  color?: TagColor;
  size?: TagSize;
  /** 削除ボタンを表示 */
  onRemove?: () => void;
  /** クリック可能にする */
  onClick?: () => void;
  /** 左側のドットを表示 */
  dot?: boolean;
  className?: string;
}

// WCAG AA (4.5:1) 準拠カラーシステム
// 各カラーの背景・テキスト・ドット・削除ボタンホバーを設計
const colorClasses: Record<TagColor, { bg: string; text: string; dot: string; remove: string }> = {
  blue: {
    bg: "bg-blue-50 border-blue-200",
    text: "text-blue-800",          // bg-blue-50 との比: ~5.9:1 ✓
    dot: "bg-blue-500",
    remove: "hover:bg-blue-200 text-blue-600",
  },
  green: {
    bg: "bg-green-50 border-green-200",
    text: "text-green-800",         // bg-green-50 との比: ~6.1:1 ✓
    dot: "bg-green-500",
    remove: "hover:bg-green-200 text-green-600",
  },
  red: {
    bg: "bg-red-50 border-red-200",
    text: "text-red-800",           // bg-red-50 との比: ~5.8:1 ✓
    dot: "bg-red-500",
    remove: "hover:bg-red-200 text-red-600",
  },
  yellow: {
    bg: "bg-yellow-50 border-yellow-200",
    text: "text-yellow-900",        // bg-yellow-50 との比: ~7.2:1 ✓ (text-yellow-700 は AA 非準拠)
    dot: "bg-yellow-500",
    remove: "hover:bg-yellow-200 text-yellow-700",
  },
  purple: {
    bg: "bg-purple-50 border-purple-200",
    text: "text-purple-800",        // bg-purple-50 との比: ~6.0:1 ✓
    dot: "bg-purple-500",
    remove: "hover:bg-purple-200 text-purple-600",
  },
  pink: {
    bg: "bg-pink-50 border-pink-200",
    text: "text-pink-800",          // bg-pink-50 との比: ~5.7:1 ✓
    dot: "bg-pink-500",
    remove: "hover:bg-pink-200 text-pink-600",
  },
  slate: {
    bg: "bg-slate-100 border-slate-200",
    text: "text-slate-800",         // bg-slate-100 との比: ~7.0:1 ✓
    dot: "bg-slate-500",
    remove: "hover:bg-slate-200 text-slate-600",
  },
};

const sizeClasses: Record<TagSize, { wrapper: string; text: string; dot: string; removeSize: string }> = {
  sm: { wrapper: "px-2 py-0.5 gap-1",    text: "text-xs", dot: "h-1.5 w-1.5", removeSize: "h-3.5 w-3.5" },
  md: { wrapper: "px-2.5 py-1 gap-1.5",  text: "text-xs", dot: "h-2 w-2",     removeSize: "h-3.5 w-3.5" },
  lg: { wrapper: "px-3 py-1.5 gap-2",    text: "text-sm", dot: "h-2 w-2",     removeSize: "h-4 w-4" },
};

export function Tag({
  children,
  color = "blue",
  size = "md",
  onRemove,
  onClick,
  dot = false,
  className = "",
}: TagProps) {
  const c = colorClasses[color];
  const s = sizeClasses[size];

  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={[
        "inline-flex items-center rounded-full border font-medium",
        "transition-colors duration-150",
        c.bg,
        c.text,
        s.wrapper,
        s.text,
        onClick
          ? "cursor-pointer hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {dot && (
        <span
          className={["flex-shrink-0 rounded-full", c.dot, s.dot].join(" ")}
          aria-hidden="true"
        />
      )}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`${typeof children === "string" ? children : "タグ"} を削除`}
          className={[
            // インライン要素のため min 20px（タグ内に収めるサイズ）
            // TagInput 内での使用を考慮し h-5/w-5 に統一
            "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full p-0.5 transition-colors",
            c.remove,
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-current",
          ].join(" ")}
        >
          <svg className={[s.removeSize].join(" ")} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </Tag>
  );
}

// 使用例:
// <Tag color="blue" dot>TypeScript</Tag>
// <Tag color="green" onRemove={() => remove("react")}>React</Tag>
// <Tag color="red" size="sm" onClick={() => filter("bug")}>バグ</Tag>
// <Tag color="yellow" dot>注意</Tag>   // yellow は text-yellow-900 で WCAG AA 準拠
