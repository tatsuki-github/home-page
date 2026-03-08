/**
 * Tooltip — ホバー/フォーカスで表示するツールチップ
 *
 * 設計原則（Refactoring UI）:
 * - アイコンだけのボタンに必須（ラベル補助）
 * - aria-describedby でアクセシビリティ確保
 *
 * アクセシビリティ: フォーカス時も表示、キーボード操作可能。prefers-reduced-motion 時はアニメーション控えめを推奨
 */

import { ReactNode, useId, useState } from "react";

type TooltipPlacement = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: TooltipPlacement;
  delay?: number;
  disabled?: boolean;
  className?: string;
}

const placementClasses: Record<
  TooltipPlacement,
  { container: string; tooltip: string; arrow: string }
> = {
  top: {
    container: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    tooltip: "",
    arrow: "top-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent border-t-slate-800",
  },
  bottom: {
    container: "top-full left-1/2 -translate-x-1/2 mt-2",
    tooltip: "",
    arrow: "bottom-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent border-b-slate-800",
  },
  left: {
    container: "right-full top-1/2 -translate-y-1/2 mr-2",
    tooltip: "",
    arrow: "left-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent border-l-slate-800",
  },
  right: {
    container: "left-full top-1/2 -translate-y-1/2 ml-2",
    tooltip: "",
    arrow: "right-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent border-r-slate-800",
  },
};

export function Tooltip({
  content,
  children,
  placement = "top",
  disabled = false,
  className = "",
}: TooltipProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const p = placementClasses[placement];

  if (disabled) return <>{children}</>;

  return (
    <span
      className={["relative inline-flex", className].filter(Boolean).join(" ")}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={() => setVisible(true)}
      onBlurCapture={() => setVisible(false)}
    >
      {/* トリガー要素に aria-describedby を付与 */}
      <span aria-describedby={visible ? id : undefined} className="contents">
        {children}
      </span>

      {/* ツールチップ本体 */}
      {visible && (
        <span
          id={id}
          role="tooltip"
          className={[
            "pointer-events-none absolute z-50 whitespace-nowrap",
            "rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white shadow-md",
            "animate-in fade-in-0 zoom-in-95 duration-150",
            p.container,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {content}
          {/* 矢印 */}
          <span
            className={[
              "absolute h-0 w-0 border-4",
              p.arrow,
            ].join(" ")}
            aria-hidden="true"
          />
        </span>
      )}
    </span>
  );
}

// 使用例:
// <Tooltip content="削除（元に戻せません）" placement="top">
//   <Button variant="danger" size="sm">
//     <TrashIcon className="h-4 w-4" />
//   </Button>
// </Tooltip>
//
// // アイコンボタンにラベルを補足
// <Tooltip content="設定を開く">
//   <button aria-label="設定">⚙</button>
// </Tooltip>
