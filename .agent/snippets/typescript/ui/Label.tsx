/**
 * Label — フォームラベルの基本コンポーネント
 *
 * 設計原則（Refactoring UI）:
 * - ラベルはフィールドの上に配置し、スキャン性を確保（推奨パターン）
 * - 必須マーカーはアスタリスク（スクリーンリーダー向けに aria-hidden）
 * - optional フラグで「(任意)」を自然に表示
 * - size で視覚的階層を調整
 *
 * デザイントークン:
 * - テキスト: slate-700（ラベル）、slate-400（任意表記）
 * - Semantic: red-500（必須マーカー）
 */

import { LabelHTMLAttributes, ReactNode } from "react";

type LabelSize = "sm" | "md" | "lg";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode;
  required?: boolean;
  optional?: boolean;
  size?: LabelSize;
}

const sizeClasses: Record<LabelSize, string> = {
  sm: "text-xs font-medium",
  md: "text-sm font-medium",
  lg: "text-base font-semibold",
};

export function Label({
  children,
  required = false,
  optional = false,
  size = "md",
  className = "",
  ...props
}: LabelProps) {
  return (
    <label
      className={[
        "inline-flex items-center gap-1 text-slate-700",
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
      {required && !optional && (
        <span className="text-red-500 text-xs" aria-hidden="true">
          *
        </span>
      )}
      {optional && !required && (
        <span className="text-slate-400 text-xs font-normal">(任意)</span>
      )}
    </label>
  );
}

// 使用例:
// // 必須フィールド
// <Label htmlFor="email" required>メールアドレス</Label>
// <input id="email" type="email" />
//
// // 任意フィールド
// <Label htmlFor="bio" optional>自己紹介</Label>
// <textarea id="bio" />
//
// // 大見出しラベル（フォームセクション）
// <Label size="lg">プロフィール設定</Label>
