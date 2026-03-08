/**
 * CommandPalette — コマンドパレット / クイック検索
 *
 * 設計原則（Refactoring UI §8 モーダル / §2 フォーム入力）:
 * - ⌘K / Ctrl+K で起動するキーボード駆動 UI
 * - インクリメンタルサーチでフィルタリング
 * - 矢印キーで項目を移動、Enterで選択
 * - ESC / 背景クリックで閉じる
 * - グルーピング + アイコンでスキャン性を向上
 */

import {
  KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { ReactNode } from "react";

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  shortcut?: string[];
  onSelect: () => void;
}

interface CommandGroup {
  heading: string;
  items: CommandItem[];
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  groups: CommandGroup[];
  placeholder?: string;
}

export function CommandPalette({
  open,
  onClose,
  groups,
  placeholder = "コマンドを検索...",
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // フィルタリング
  const filteredGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.description?.toLowerCase().includes(query.toLowerCase())
      ),
    }))
    .filter((group) => group.items.length > 0);

  const allItems = filteredGroups.flatMap((g) => g.items);

  // リセット
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  // アクティブ項目のスクロール
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // スクロールロック
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // グローバルキーバインド
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const handleSelect = useCallback(
    (item: CommandItem) => {
      item.onSelect();
      onClose();
    },
    [onClose]
  );

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (allItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % allItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + allItems.length) % allItems.length);
    } else if (e.key === "Enter" && allItems[activeIndex]) {
      e.preventDefault();
      handleSelect(allItems[activeIndex]);
    }
  }

  // クエリ変更時にインデックスリセット
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  // Pre-compute index map for items
  const itemIndexMap = new Map<string, number>();
  let counter = 0;
  for (const group of filteredGroups) {
    for (const item of group.items) {
      itemIndexMap.set(item.id, counter++);
    }
  }

  const activeItem = allItems[activeIndex];
  const activeOptionId = activeItem ? `cmd-option-${activeItem.id}` : undefined;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] p-4">
      {/* オーバーレイ */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* パレット */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="コマンドパレット"
        className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden"
      >
        {/* 検索入力 */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <svg
            className="h-5 w-5 flex-shrink-0 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={true}
            aria-controls="cmd-listbox"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 border-0 bg-transparent py-3 text-sm text-slate-900 placeholder-slate-400 outline-none"
          />
          <kbd className="hidden sm:inline-flex rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-400 font-mono">
            ESC
          </kbd>
        </div>

        {/* 結果リスト */}
        <div ref={listRef} className="max-h-72 overflow-y-auto py-2" role="listbox" id="cmd-listbox">
          {filteredGroups.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-400">
              一致する結果がありません
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.heading}>
                <p className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {group.heading}
                </p>
                {group.items.map((item) => {
                  const idx = itemIndexMap.get(item.id) ?? 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      id={`cmd-option-${item.id}`}
                      aria-selected={idx === activeIndex}
                      data-index={idx}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={[
                        "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm",
                        "transition-colors duration-75",
                        idx === activeIndex
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-700",
                      ].join(" ")}
                    >
                      {item.icon && (
                        <span className="flex-shrink-0 text-base" aria-hidden="true">
                          {item.icon}
                        </span>
                      )}
                      <div className="flex-1 min-w-0">
                        <span className="block font-medium truncate">
                          {item.label}
                        </span>
                        {item.description && (
                          <span className="block text-xs text-slate-400 truncate">
                            {item.description}
                          </span>
                        )}
                      </div>
                      {item.shortcut && (
                        <span className="flex-shrink-0 flex items-center gap-0.5">
                          {item.shortcut.map((key, i) => (
                            <kbd
                              key={i}
                              className="inline-flex items-center justify-center min-w-[1.25rem] rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[10px] text-slate-400 font-mono"
                            >
                              {key}
                            </kbd>
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// 使用例:
// const [open, setOpen] = useState(false);
// // ⌘K でトグル
// useEffect(() => {
//   const handler = (e: KeyboardEvent) => {
//     if ((e.metaKey || e.ctrlKey) && e.key === "k") {
//       e.preventDefault();
//       setOpen((v) => !v);
//     }
//   };
//   document.addEventListener("keydown", handler);
//   return () => document.removeEventListener("keydown", handler);
// }, []);
//
// <CommandPalette
//   open={open}
//   onClose={() => setOpen(false)}
//   groups={[
//     {
//       heading: "ページ",
//       items: [
//         { id: "home", label: "ホーム", icon: "🏠", shortcut: ["⌘", "H"], onSelect: () => navigate("/") },
//         { id: "settings", label: "設定", icon: "⚙️", onSelect: () => navigate("/settings") },
//       ],
//     },
//     {
//       heading: "アクション",
//       items: [
//         { id: "new", label: "新規作成", icon: "➕", shortcut: ["⌘", "N"], onSelect: handleNew },
//       ],
//     },
//   ]}
// />
