/**
 * KBD — キーボードショートカット表示
 *
 * 設計原則（Refactoring UI §1 視覚的階層）:
 * - Tertiary レベルの視覚的重みで控えめに表示
 * - ボーダー + 内側シャドウでキーキャップの立体感を表現
 * - 等幅フォントで文字幅を統一
 */

import { ReactNode } from "react";

interface KBDProps {
  children: ReactNode;
  /** 複数キーを "+" で結合して表示 */
  keys?: string[];
  size?: "sm" | "md";
  className?: string;
}

const sizeClasses = {
  sm: "min-w-[1.25rem] px-1 py-0.5 text-[10px]",
  md: "min-w-[1.5rem] px-1.5 py-0.5 text-xs",
};

function SingleKey({
  children,
  size = "md",
}: {
  children: ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <kbd
      className={[
        "inline-flex items-center justify-center rounded border border-slate-300 bg-slate-50",
        "font-mono font-medium text-slate-500",
        "shadow-[0_1px_0_1px_rgba(0,0,0,0.05)]",
        sizeClasses[size],
      ].join(" ")}
    >
      {children}
    </kbd>
  );
}

export function KBD({
  children,
  keys,
  size = "md",
  className = "",
}: KBDProps) {
  if (keys && keys.length > 0) {
    return (
      <span
        className={["inline-flex items-center gap-0.5", className]
          .filter(Boolean)
          .join(" ")}
      >
        {keys.map((key, i) => (
          <span key={i} className="inline-flex items-center gap-0.5">
            {i > 0 && (
              <span className="text-slate-300 text-xs mx-0.5" aria-hidden="true">
                +
              </span>
            )}
            <SingleKey size={size}>{key}</SingleKey>
          </span>
        ))}
      </span>
    );
  }

  return (
    <SingleKey size={size}>
      <span className={className}>{children}</span>
    </SingleKey>
  );
}

// 使用例:
// <KBD keys={["⌘", "K"]} />
// <KBD keys={["Ctrl", "Shift", "P"]} size="sm" />
// <KBD>Enter</KBD>
// <p className="text-sm text-slate-500">
//   <KBD keys={["⌘", "S"]} /> で保存
// </p>
