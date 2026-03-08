/**
 * MultiSelect — タグ形式の複数選択セレクト
 *
 * 設計原則（Refactoring UI）:
 * - 選択済みアイテムはタグ（Chip）として視覚的に表示（視覚的階層）
 * - 検索フィルタリングで目的の選択肢をすばやく発見
 * - Backspace で最後のタグを削除（キーボードフレンドリー）
 * - max プロパティで選択上限を制限可能
 */

import {
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value?: string[];
  onChange?: (values: string[]) => void;
  placeholder?: string;
  label?: string;
  hint?: string;
  error?: string;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder = "選択してください",
  label,
  hint,
  error,
  max,
  disabled = false,
  className = "",
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.filter((o) => value.includes(o.value));
  const available = options.filter(
    (o) =>
      !value.includes(o.value) &&
      (!query || o.label.toLowerCase().includes(query.toLowerCase()))
  );
  const isAtMax = max !== undefined && value.length >= max;

  const remove = (val: string) => {
    onChange?.(value.filter((v) => v !== val));
  };

  const toggle = (option: MultiSelectOption) => {
    if (option.disabled || isAtMax) return;
    const next = value.includes(option.value)
      ? value.filter((v) => v !== option.value)
      : [...value, option.value];
    onChange?.(next);
    setQuery("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !query && value.length > 0) {
      remove(value[value.length - 1]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, available.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && available[activeIndex]) {
      e.preventDefault();
      toggle(available[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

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
        <label
          id={labelId}
          htmlFor={id}
          className="text-sm font-medium text-slate-700"
        >
          {label}
          {max && (
            <span className="ml-1.5 text-xs font-normal text-slate-400">
              (最大 {max} 件)
            </span>
          )}
        </label>
      )}

      <div ref={containerRef} className="relative">
        <div
          onClick={() => {
            if (!disabled) {
              setOpen(true);
              inputRef.current?.focus();
            }
          }}
          className={[
            "flex flex-wrap gap-1.5 min-h-[40px] px-2 py-1.5 rounded-md border bg-white cursor-text",
            "transition-colors duration-150 focus-within:ring-1",
            disabled ? "opacity-50 cursor-not-allowed" : "",
            hasError
              ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-500"
              : "border-slate-300 focus-within:border-blue-500 focus-within:ring-blue-500",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {/* 選択済みタグ */}
          {selected.map((opt) => (
            <span
              key={opt.value}
              className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700"
            >
              {opt.label}
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(opt.value);
                  }}
                  className="ml-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-blue-200 text-blue-500 hover:text-blue-700 transition-colors focus:outline-none"
                  aria-label={`${opt.label}を削除`}
                >
                  <svg
                    className="h-2.5 w-2.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </span>
          ))}

          {/* 検索入力 */}
          {!isAtMax && (
            <input
              ref={inputRef}
              id={id}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
                if (!open) setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => setOpen(true)}
              placeholder={value.length === 0 ? placeholder : ""}
              disabled={disabled}
              className="flex-1 min-w-[80px] border-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-autocomplete="list"
              aria-controls={open ? listId : undefined}
            />
          )}
          {isAtMax && (
            <span className="self-center text-xs text-slate-400 px-1">
              上限に達しました
            </span>
          )}
        </div>

        {/* ドロップダウン */}
        {open && !isAtMax && (
          <ul
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : "選択肢"}
            className="absolute z-50 mt-1 w-full max-h-56 overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-lg"
          >
            {available.length === 0 ? (
              <li className="px-3 py-2 text-sm text-slate-400 text-center">
                {query ? "見つかりません" : "すべて選択済み"}
              </li>
            ) : (
              available.map((opt, i) => (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={false}
                  aria-disabled={opt.disabled}
                  onClick={() => toggle(opt)}
                  onMouseEnter={() => !opt.disabled && setActiveIndex(i)}
                  className={[
                    "flex items-center gap-2 px-3 py-2 text-sm cursor-pointer transition-colors",
                    opt.disabled ? "text-slate-300 cursor-not-allowed" : "",
                    i === activeIndex && !opt.disabled
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-50",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {opt.label}
                </li>
              ))
            )}
          </ul>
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
// const [selected, setSelected] = useState<string[]>([]);
// <MultiSelect
//   label="技術スタック"
//   value={selected}
//   onChange={setSelected}
//   max={5}
//   options={[
//     { value: "react", label: "React" },
//     { value: "typescript", label: "TypeScript" },
//     { value: "nextjs", label: "Next.js" },
//     { value: "tailwind", label: "Tailwind CSS" },
//     { value: "prisma", label: "Prisma" },
//   ]}
//   hint="使用している技術を選択（最大5件）"
// />
