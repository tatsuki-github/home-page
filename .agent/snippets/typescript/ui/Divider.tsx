/**
 * Divider — 区切り線（ラベル付き / 装飾付き）
 *
 * 設計原則（Refactoring UI §3-5 ボーダーの代替）:
 * - ボーダー線だけでなく、テキストやアクセントカラーで意味を持たせる
 * - ボーダーの多用はビジーに見える → 余白で済む場合は使わない
 */

import { ReactNode } from "react";

type DividerVariant = "solid" | "dashed" | "dotted";
type DividerAlignment = "left" | "center" | "right";

interface DividerProps {
  label?: ReactNode;
  variant?: DividerVariant;
  alignment?: DividerAlignment;
  /** アクセントカラー（ラベルなし時）*/
  accent?: boolean;
  className?: string;
}

const variantClasses: Record<DividerVariant, string> = {
  solid:  "border-slate-200",
  dashed: "border-dashed border-slate-300",
  dotted: "border-dotted border-slate-300",
};

const lineBase = "flex-1 border-t";

export function Divider({
  label,
  variant = "solid",
  alignment = "center",
  accent = false,
  className = "",
}: DividerProps) {
  const lineClass = [lineBase, accent ? "border-blue-200" : variantClasses[variant]].join(" ");

  if (!label) {
    return (
      <hr
        className={[
          "border-t",
          accent ? "border-blue-200" : variantClasses[variant],
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={["flex items-center gap-3 my-4", className]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 左の線（centerまたはrightの場合） */}
      {(alignment === "center" || alignment === "right") && (
        <span className={lineClass} aria-hidden="true" />
      )}

      {/* ラベル */}
      <span
        className={[
          "flex-shrink-0 text-xs font-medium whitespace-nowrap",
          accent ? "text-blue-500" : "text-slate-400",
          alignment === "left" ? "" : "",
        ].join(" ")}
      >
        {label}
      </span>

      {/* 右の線（centerまたはleftの場合） */}
      {(alignment === "center" || alignment === "left") && (
        <span className={lineClass} aria-hidden="true" />
      )}
    </div>
  );
}

// 使用例:
// <Divider />
// <Divider label="または" />
// <Divider label="または" variant="dashed" />
// <Divider label="2026年3月" alignment="left" accent />
