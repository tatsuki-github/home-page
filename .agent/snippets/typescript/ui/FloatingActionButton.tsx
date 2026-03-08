/**
 * FloatingActionButton (FAB) — 画面固定の主要アクションボタン
 *
 * 設計原則（Refactoring UI）:
 * - FAB は Primary Action のみ（1画面1個の原則）
 * - エレベーション xl で他要素より前面
 *
 * UX（Fitts's Law）: default h-14 w-14（56px）、mini h-10（40px）は補助用
 */

import { ButtonHTMLAttributes, ReactNode } from "react";

type FabSize = "mini" | "default" | "extended";
type FabPosition = "bottom-right" | "bottom-left" | "bottom-center";
type FabColor = "primary" | "secondary" | "surface";

interface FloatingActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label?: string; // extended FAB 用ラベル / mini の場合は aria-label として使用
  size?: FabSize;
  color?: FabColor;
  position?: FabPosition; // fixed 配置する場合
  fixed?: boolean; // true: fixed, false: 通常フロー内
}

const sizeClasses: Record<FabSize, string> = {
  mini: "h-10 w-10 rounded-xl text-base",
  default: "h-14 w-14 rounded-2xl text-lg",
  extended: "h-14 min-w-[8rem] rounded-2xl px-5 gap-2 text-sm font-semibold",
};

const colorClasses: Record<FabColor, string> = {
  primary:
    "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 focus-visible:ring-blue-500",
  secondary:
    "bg-white text-blue-600 border border-slate-200 hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-blue-500",
  surface:
    "bg-slate-800 text-white hover:bg-slate-900 active:bg-slate-950 focus-visible:ring-slate-500",
};

const positionClasses: Record<FabPosition, string> = {
  "bottom-right": "bottom-6 right-6",
  "bottom-left": "bottom-6 left-6",
  "bottom-center": "bottom-6 left-1/2 -translate-x-1/2",
};

export function FloatingActionButton({
  icon,
  label,
  size = "default",
  color = "primary",
  position = "bottom-right",
  fixed = true,
  className = "",
  ...props
}: FloatingActionButtonProps) {
  const isExtended = size === "extended";

  return (
    <button
      aria-label={!isExtended ? (label ?? "アクション") : undefined}
      className={[
        "inline-flex items-center justify-center",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "transition-all duration-150",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        // 二重シャドウ（直接光 + 環境光）
        "shadow-[0_4px_6px_rgba(0,0,0,0.07),0_8px_24px_rgba(0,0,0,0.12)]",
        "hover:shadow-[0_6px_12px_rgba(0,0,0,0.1),0_10px_32px_rgba(0,0,0,0.15)]",
        "active:shadow-[0_2px_4px_rgba(0,0,0,0.08)]",
        "active:scale-95",
        colorClasses[color],
        sizeClasses[size],
        fixed ? `fixed z-30 ${positionClasses[position]}` : "relative",
        className,
      ].join(" ")}
      {...props}
    >
      <span className={`flex-shrink-0 ${size === "mini" ? "h-5 w-5" : "h-6 w-6"}`} aria-hidden="true">
        {icon}
      </span>
      {isExtended && label && (
        <span>{label}</span>
      )}
    </button>
  );
}

// ── FAB グループ（複数 FAB の縦並び） ───────────────────────────

interface FabGroupProps {
  children: ReactNode;
  position?: FabPosition;
}

export function FabGroup({ children, position = "bottom-right" }: FabGroupProps) {
  return (
    <div
      className={`fixed z-30 flex flex-col-reverse items-end gap-3 ${positionClasses[position]}`}
    >
      {children}
    </div>
  );
}

// ── よく使うアイコン ─────────────────────────────────────────────

export const FabIcon = {
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-full w-full" aria-hidden="true">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  ),
  Edit: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-full w-full" aria-hidden="true">
      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M17 3l4 4L10 18H6v-4L17 3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Upload: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-full w-full" aria-hidden="true">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

// 使用例:
// // 単体 FAB
// <FloatingActionButton
//   icon={<FabIcon.Plus />}
//   label="新規作成"
//   onClick={handleCreate}
// />
//
// // Extended FAB（ラベル付き）
// <FloatingActionButton
//   size="extended"
//   icon={<FabIcon.Edit />}
//   label="投稿を作成"
//   onClick={handleCreate}
// />
//
// // FAB グループ
// <FabGroup>
//   <FloatingActionButton size="default" icon={<FabIcon.Plus />} label="新規" onClick={handleCreate} />
//   <FloatingActionButton size="mini" color="secondary" icon={<FabIcon.Upload />} label="アップロード" onClick={handleUpload} />
// </FabGroup>
