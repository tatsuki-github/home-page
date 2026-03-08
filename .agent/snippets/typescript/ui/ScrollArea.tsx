/**
 * ScrollArea — カスタムスクロールバー付きスクロール領域
 *
 * 設計原則（Refactoring UI）:
 * - スクロールバーを細く・控えめにし、コンテンツを邪魔しない
 * - ホバー時に少し濃くしてインタラクティビティを伝える
 * - 方向: vertical / horizontal / both に対応
 * - Webkit と Firefox の両方でカスタムスタイルを適用
 */

import { HTMLAttributes, ReactNode } from "react";

type ScrollDirection = "vertical" | "horizontal" | "both";

interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  direction?: ScrollDirection;
  maxHeight?: string | number;
  maxWidth?: string | number;
  fadeEdge?: boolean;
}

const directionClasses: Record<ScrollDirection, string> = {
  vertical: "overflow-y-auto overflow-x-hidden",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

export function ScrollArea({
  children,
  direction = "vertical",
  maxHeight,
  maxWidth,
  fadeEdge = false,
  className = "",
  style,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      className={[
        directionClasses[direction],
        // Webkit カスタムスクロールバー
        "[&::-webkit-scrollbar]:w-1.5",
        "[&::-webkit-scrollbar-track]:bg-transparent",
        "[&::-webkit-scrollbar-thumb]:rounded-full",
        "[&::-webkit-scrollbar-thumb]:bg-slate-200",
        "hover:[&::-webkit-scrollbar-thumb]:bg-slate-300",
        "[&::-webkit-scrollbar-thumb:active]:bg-slate-400",
        // Firefox 向けスクロールバースタイル
        // NOTE: 以下のクラスは `tailwindcss-scrollbar` プラグインが必要です。
        // 未インストールの場合は `npm install -D tailwind-scrollbar` を実行し
        // tailwind.config.js の plugins に require('tailwind-scrollbar') を追加してください。
        "scrollbar-thin",
        "scrollbar-thumb-slate-200",
        "hover:scrollbar-thumb-slate-300",
        "scrollbar-track-transparent",
        // フェードエフェクト（上下端にグラデーション）
        fadeEdge && direction === "vertical"
          ? "[mask-image:linear-gradient(to_bottom,transparent,black_8%,black_92%,transparent)]"
          : "",
        fadeEdge && direction === "horizontal"
          ? "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        maxHeight,
        maxWidth,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

// 使用例:
// // 縦スクロールリスト
// <ScrollArea maxHeight={320} className="rounded-lg border border-slate-200">
//   {Array.from({ length: 50 }, (_, i) => (
//     <div key={i} className="px-4 py-2.5 text-sm border-b border-slate-100 last:border-0 hover:bg-slate-50">
//       アイテム {i + 1}
//     </div>
//   ))}
// </ScrollArea>
//
// // 横スクロールテーブル
// <ScrollArea direction="horizontal" className="rounded-lg border border-slate-200">
//   <table className="min-w-[800px] w-full">...</table>
// </ScrollArea>
//
// // フェードエフェクト付き
// <ScrollArea maxHeight={200} fadeEdge>
//   <p className="text-sm text-slate-600 leading-relaxed">長いテキスト...</p>
// </ScrollArea>
