/**
 * Combobox — 検索可能なドロップダウン選択
 *
 * 設計原則（Refactoring UI）:
 * - Select と同一スタイルシステムで統一感を維持
 * - 検索フィルタリングで目的の選択肢をすばやく発見
 * - キーボードナビゲーション: 矢印キー + Enter + ESC
 * - ARIA: role="combobox" + aria-activedescendant
 */

import {
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = "選択してください",
  searchPlaceholder = "検索...",
  label,
  hint,
  error,
  disabled = false,
  className = "",
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const id = useId();
  const listId = `${id}-list`;
  const labelId = `${id}-label`;
  const activeDescendantId = (i: number) => `${id}-option-${i}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = query
    ? options.filter((o) =>
        o.label.toLowerCase().includes(query.toLowerCase())
      )
    : options;

  const handleOpen = () => {
    if (disabled) return;
    setOpen(true);
    setQuery("");
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (option: ComboboxOption) => {
    if (option.disabled) return;
    onChange?.(option.value);
    setOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[activeIndex]) handleSelect(filtered[activeIndex]);
        break;
      case "Escape":
        setOpen(false);
        break;
    }
  };

  // 外側クリックで閉じる
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const hasError = Boolean(error);

  return (
    <div
      className={["flex flex-col gap-1", className].filter(Boolean).join(" ")}
    >
      {label && (
        <label id={labelId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <div ref={containerRef} className="relative">
        {/* トリガーボタン */}
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listId : undefined}
          disabled={disabled}
          onClick={handleOpen}
          className={[
            "w-full flex items-center justify-between px-3 py-2 text-sm rounded-md border bg-white",
            "text-left transition-colors duration-150",
            "focus:outline-none focus-visible:ring-1",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            hasError
              ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500"
              : "border-slate-300 focus-visible:border-blue-500 focus-visible:ring-blue-500",
          ].join(" ")}
        >
          <span className={selected ? "text-slate-900" : "text-slate-400"}>
            {selected?.label ?? placeholder}
          </span>
          <svg
            className="h-4 w-4 text-slate-400 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* ドロップダウン */}
        {open && (
          <div className="absolute z-50 mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg">
            {/* 検索フィールド */}
            <div className="border-b border-slate-100 p-2">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className="w-full px-2 py-1 text-sm bg-slate-50 rounded border border-slate-200 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                aria-autocomplete="list"
                aria-controls={listId}
                aria-activedescendant={
                  filtered.length > 0 ? activeDescendantId(activeIndex) : undefined
                }
              />
            </div>

            {/* オプションリスト */}
            <ul
              id={listId}
              role="listbox"
              aria-labelledby={label ? labelId : undefined}
              aria-label={label ? undefined : "選択肢"}
              className="max-h-56 overflow-y-auto py-1"
            >
              {filtered.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-400 text-center">
                  見つかりません
                </li>
              ) : (
                filtered.map((opt, i) => (
                  <li
                    key={opt.value}
                    id={activeDescendantId(i)}
                    role="option"
                    aria-selected={opt.value === value}
                    aria-disabled={opt.disabled}
                    onClick={() => handleSelect(opt)}
                    onMouseEnter={() => !opt.disabled && setActiveIndex(i)}
                    className={[
                      "flex items-center gap-2 px-3 py-2 text-sm cursor-pointer transition-colors",
                      opt.disabled
                        ? "text-slate-300 cursor-not-allowed"
                        : i === activeIndex
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-50",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {/* チェックマーク */}
                    <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center">
                      {opt.value === value && (
                        <svg
                          className="h-4 w-4 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </span>
                    {opt.label}
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>

      {hint && !hasError && (
        <p className="text-xs text-slate-500">{hint}</p>
      )}
      {hasError && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// 使用例:
// const [val, setVal] = useState("");
// <Combobox
//   label="フレームワーク"
//   value={val}
//   onChange={setVal}
//   options={[
//     { value: "react", label: "React" },
//     { value: "vue", label: "Vue" },
//     { value: "svelte", label: "Svelte" },
//     { value: "angular", label: "Angular" },
//   ]}
//   placeholder="フレームワークを選択"
//   hint="プロジェクトで使用するフレームワーク"
// />
