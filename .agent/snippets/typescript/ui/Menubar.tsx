/**
 * Menubar — アプリケーション水平メニューバー
 *
 * 設計原則（Refactoring UI）:
 * - アプリケーションのグローバルアクション（ファイル・編集・表示）を提供
 * - ホバー中に別メニューを開くと即座に切り替わる（標準的な動作）
 * - キーボード: 矢印キーでメニュー間を移動、ESC で閉じる
 * - ショートカットは右揃えで Tertiary テキストカラー
 */

import { ReactNode, useEffect, useRef, useState } from "react";

interface MenubarItemDef {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  checked?: boolean;
  separator?: never;
}

interface MenubarSeparator {
  separator: true;
  label?: never;
  icon?: never;
  shortcut?: never;
  onClick?: never;
  disabled?: never;
  checked?: never;
}

export type MenuEntry = MenubarItemDef | MenubarSeparator;

export interface MenubarMenu {
  label: string;
  items: MenuEntry[];
}

interface MenubarProps {
  menus: MenubarMenu[];
  className?: string;
}

export function Menubar({ menus, className = "" }: MenubarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const close = () => setOpenIndex(null);

  useEffect(() => {
    if (openIndex === null) return;
    function mouseHandler(e: MouseEvent) {
      if (!barRef.current?.contains(e.target as Node)) close();
    }
    function keyHandler(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close();
        buttonRefs.current[openIndex!]?.focus();
      }
      if (e.key === "ArrowLeft") {
        setOpenIndex((i) =>
          i !== null ? ((i - 1 + menus.length) % menus.length) : null
        );
      }
      if (e.key === "ArrowRight") {
        setOpenIndex((i) =>
          i !== null ? (i + 1) % menus.length : null
        );
      }
    }
    document.addEventListener("mousedown", mouseHandler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", mouseHandler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [openIndex, menus.length]);

  return (
    <div
      ref={barRef}
      className={[
        "flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white px-1 py-1 shadow-sm",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="menubar"
    >
      {menus.map((menu, mi) => {
        const isOpen = openIndex === mi;
        return (
          <div key={mi} className="relative">
            <button
              ref={(el) => {
                buttonRefs.current[mi] = el;
              }}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : mi)}
              onMouseEnter={() => openIndex !== null && setOpenIndex(mi)}
              className={[
                "rounded px-3 py-1.5 text-sm font-medium transition-colors",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                isOpen
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-700 hover:bg-slate-50 hover:text-slate-900",
              ].join(" ")}
            >
              {menu.label}
            </button>

            {isOpen && (
              <div
                className="absolute left-0 top-full z-50 mt-1 min-w-[200px] rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                role="menu"
              >
                {menu.items.map((item, ii) => {
                  if ("separator" in item && item.separator) {
                    return (
                      <div
                        key={ii}
                        className="my-1 h-px bg-slate-100"
                        role="separator"
                      />
                    );
                  }
                  const menuItem = item as MenubarItemDef;
                  return (
                    <button
                      key={ii}
                      type="button"
                      role="menuitem"
                      disabled={menuItem.disabled}
                      onClick={() => {
                        menuItem.onClick?.();
                        close();
                      }}
                      className={[
                        "flex w-full items-center justify-between gap-4 px-3 py-2 text-sm transition-colors",
                        "focus:outline-none focus-visible:bg-slate-50",
                        menuItem.disabled
                          ? "text-slate-300 cursor-not-allowed"
                          : "text-slate-700 hover:bg-slate-50 hover:text-slate-900",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <span className="flex items-center gap-2.5">
                        {menuItem.checked !== undefined && (
                          <span className="flex h-4 w-4 items-center justify-center flex-shrink-0">
                            {menuItem.checked && (
                              <svg
                                className="h-3.5 w-3.5 text-blue-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            )}
                          </span>
                        )}
                        {menuItem.icon && (
                          <span
                            className="h-4 w-4 flex-shrink-0"
                            aria-hidden="true"
                          >
                            {menuItem.icon}
                          </span>
                        )}
                        {menuItem.label}
                      </span>
                      {menuItem.shortcut && (
                        <span className="text-xs text-slate-400 font-mono flex-shrink-0">
                          {menuItem.shortcut}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// 使用例:
// <Menubar
//   menus={[
//     {
//       label: "ファイル",
//       items: [
//         { label: "新規作成", shortcut: "⌘N", onClick: handleNew },
//         { label: "開く...", shortcut: "⌘O", onClick: handleOpen },
//         { separator: true },
//         { label: "保存", shortcut: "⌘S", onClick: handleSave },
//         { label: "名前を付けて保存...", shortcut: "⌘⇧S", onClick: handleSaveAs },
//       ],
//     },
//     {
//       label: "編集",
//       items: [
//         { label: "元に戻す", shortcut: "⌘Z", onClick: handleUndo },
//         { label: "やり直し", shortcut: "⌘⇧Z", onClick: handleRedo },
//         { separator: true },
//         { label: "切り取り", shortcut: "⌘X", onClick: handleCut },
//         { label: "コピー", shortcut: "⌘C", onClick: handleCopy },
//         { label: "貼り付け", shortcut: "⌘V", onClick: handlePaste },
//       ],
//     },
//     {
//       label: "表示",
//       items: [
//         { label: "サイドバー", shortcut: "⌘B", checked: sidebarVisible, onClick: toggleSidebar },
//         { label: "全画面", shortcut: "⌘⇧F", onClick: handleFullscreen },
//       ],
//     },
//   ]}
// />
