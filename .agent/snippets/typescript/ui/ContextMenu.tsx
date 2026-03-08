/**
 * ContextMenu — 右クリック対応のコンテキストメニュー
 *
 * 設計原則（Refactoring UI）:
 * - Dropdown と同スタイル（区切り線・アイコン・Danger カラー）
 * - ポータルレンダリングで z-index の重なり問題を回避
 * - ビューポート端の検知で画面外にはみ出さない
 */

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ContextMenuItemDef {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  onClick?: () => void;
  danger?: boolean;
  disabled?: boolean;
  separator?: never;
}

interface ContextMenuSeparator {
  separator: true;
  label?: never;
  icon?: never;
  shortcut?: never;
  onClick?: never;
  danger?: never;
  disabled?: never;
}

export type ContextMenuEntry = ContextMenuItemDef | ContextMenuSeparator;

interface ContextMenuProps {
  items: ContextMenuEntry[];
  children: ReactNode;
}

export function ContextMenu({ items, children }: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const open = (e: React.MouseEvent) => {
    e.preventDefault();
    setPos({ x: e.clientX, y: e.clientY });
  };

  const close = () => setPos(null);

  // 外側クリック・スクロール・ESC で閉じる
  useEffect(() => {
    if (!pos) return;
    function mouseHandler(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) close();
    }
    function keyHandler(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("mousedown", mouseHandler);
    document.addEventListener("scroll", close, true);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", mouseHandler);
      document.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [pos]);

  // ビューポート端補正
  const getMenuStyle = (): React.CSSProperties => {
    if (!pos) return {};
    const menuWidth = 192;
    const menuHeight = items.length * 40;
    const x = pos.x + menuWidth > window.innerWidth ? pos.x - menuWidth : pos.x;
    const y =
      pos.y + menuHeight > window.innerHeight ? pos.y - menuHeight : pos.y;
    return { top: y, left: x };
  };

  return (
    <>
      <div onContextMenu={open} className="contents">
        {children}
      </div>

      {pos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{ ...getMenuStyle(), position: "fixed", zIndex: 9999 }}
            className="min-w-[192px] rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            role="menu"
            aria-label="コンテキストメニュー"
          >
            {items.map((item, i) => {
              if ("separator" in item && item.separator) {
                return (
                  <div
                    key={i}
                    className="my-1 h-px bg-slate-100"
                    role="separator"
                  />
                );
              }
              const menuItem = item as ContextMenuItemDef;
              return (
                <button
                  key={i}
                  type="button"
                  role="menuitem"
                  disabled={menuItem.disabled}
                  onClick={() => {
                    menuItem.onClick?.();
                    close();
                  }}
                  className={[
                    "flex w-full items-center justify-between gap-2 px-3 py-2 text-sm transition-colors",
                    "focus:outline-none focus-visible:bg-slate-50",
                    menuItem.disabled
                      ? "text-slate-300 cursor-not-allowed"
                      : menuItem.danger
                      ? "text-red-600 hover:bg-red-50"
                      : "text-slate-700 hover:bg-slate-50",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="flex items-center gap-2">
                    {menuItem.icon && (
                      <span
                        className="flex h-4 w-4 flex-shrink-0 items-center justify-center"
                        aria-hidden="true"
                      >
                        {menuItem.icon}
                      </span>
                    )}
                    {menuItem.label}
                  </span>
                  {menuItem.shortcut && (
                    <span className="text-xs text-slate-400 font-mono">
                      {menuItem.shortcut}
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}

// 使用例:
// <ContextMenu
//   items={[
//     { label: "コピー", shortcut: "⌘C", onClick: handleCopy },
//     { label: "カット", shortcut: "⌘X", onClick: handleCut },
//     { label: "貼り付け", shortcut: "⌘V", onClick: handlePaste },
//     { separator: true },
//     { label: "名前を変更", onClick: handleRename },
//     { separator: true },
//     { label: "削除", danger: true, onClick: handleDelete },
//   ]}
// >
//   <div className="rounded-lg border-2 border-dashed border-slate-300 p-8 text-center text-slate-500">
//     右クリックでメニューを表示
//   </div>
// </ContextMenu>
