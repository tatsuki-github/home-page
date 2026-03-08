/**
 * ResizablePanel — ドラッグでリサイズ可能なパネルレイアウト
 *
 * 設計原則（Refactoring UI）:
 * - リサイズハンドルは細く控えめ（2px）だがホバーで太く視認性向上
 * - ハンドルのグリップドットで「ドラッグ可能」を視覚的に示す
 * - 最小幅/最大幅で崩れを防ぐ
 * - 水平・垂直どちらの分割も対応
 */

import { ReactNode, useRef, useState, useCallback, useEffect } from "react";

type PanelDirection = "horizontal" | "vertical";

interface ResizablePanelGroupProps {
  direction?: PanelDirection;
  children: [ReactNode, ReactNode]; // 2ペインのみ
  defaultSizePct?: number; // 最初のペインの初期サイズ(%)
  minSizePct?: number; // 最小サイズ(%)
  maxSizePct?: number; // 最大サイズ(%)
  className?: string;
}

export function ResizablePanelGroup({
  direction = "horizontal",
  children,
  defaultSizePct = 50,
  minSizePct = 20,
  maxSizePct = 80,
  className = "",
}: ResizablePanelGroupProps) {
  const [sizePct, setSizePct] = useState(defaultSizePct);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isHorizontal = direction === "horizontal";

  const startDrag = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      setDragging(true);
    },
    []
  );

  useEffect(() => {
    if (!dragging) return;

    function onMove(e: MouseEvent | TouchEvent) {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      let pct: number;
      if (isHorizontal) {
        pct = ((clientX - rect.left) / rect.width) * 100;
      } else {
        pct = ((clientY - rect.top) / rect.height) * 100;
      }

      setSizePct(Math.max(minSizePct, Math.min(maxSizePct, pct)));
    }

    function onUp() {
      setDragging(false);
    }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("touchmove", onMove);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchend", onUp);
    };
  }, [dragging, isHorizontal, minSizePct, maxSizePct]);

  const [first, second] = children;

  return (
    <div
      ref={containerRef}
      className={[
        "flex overflow-hidden",
        isHorizontal ? "flex-row" : "flex-col",
        dragging ? (isHorizontal ? "cursor-col-resize" : "cursor-row-resize") : "",
        className,
      ].join(" ")}
    >
      {/* 第1ペイン */}
      <div
        style={isHorizontal ? { width: `${sizePct}%` } : { height: `${sizePct}%` }}
        className="overflow-auto"
      >
        {first}
      </div>

      {/* リサイズハンドル */}
      <div
        role="separator"
        aria-orientation={isHorizontal ? "vertical" : "horizontal"}
        aria-label="パネルのリサイズ"
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        className={[
          "group relative flex flex-shrink-0 items-center justify-center",
          "bg-slate-200 transition-colors hover:bg-blue-400",
          dragging ? "bg-blue-500" : "",
          isHorizontal
            ? "w-1.5 cursor-col-resize hover:w-2 transition-all"
            : "h-1.5 cursor-row-resize hover:h-2 transition-all",
        ].join(" ")}
      >
        {/* グリップドット */}
        <span
          className={[
            "flex gap-0.5 opacity-40 group-hover:opacity-70",
            isHorizontal ? "flex-col" : "flex-row",
          ].join(" ")}
          aria-hidden="true"
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1 w-1 rounded-full bg-slate-600" />
          ))}
        </span>
      </div>

      {/* 第2ペイン */}
      <div className="flex-1 overflow-auto">
        {second}
      </div>
    </div>
  );
}

// ── 単一パネルのラッパー（スロット用） ──────────────────────────

interface PanelProps {
  children: ReactNode;
  className?: string;
  minWidth?: string;
  minHeight?: string;
}

export function Panel({ children, className = "", minWidth, minHeight }: PanelProps) {
  return (
    <div
      className={`h-full overflow-auto ${className}`}
      style={{ minWidth, minHeight }}
    >
      {children}
    </div>
  );
}

// 使用例:
// // 左右分割（コードエディタ + プレビュー）
// <ResizablePanelGroup direction="horizontal" defaultSizePct={40} className="h-[600px]">
//   <Panel className="bg-slate-900 p-4">
//     <pre className="text-green-400 text-sm">{"// コード"}</pre>
//   </Panel>
//   <Panel className="bg-white p-4">
//     プレビュー
//   </Panel>
// </ResizablePanelGroup>
//
// // 上下分割（エディタ + ターミナル）
// <ResizablePanelGroup direction="vertical" defaultSizePct={70} className="h-[500px]">
//   <Panel className="p-4">エディタ</Panel>
//   <Panel className="bg-slate-900 p-3 font-mono text-sm text-green-400">ターミナル</Panel>
// </ResizablePanelGroup>
