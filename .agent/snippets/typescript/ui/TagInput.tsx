/**
 * TagInput — タグ/チップ入力コンポーネント
 *
 * 設計原則（Refactoring UI）:
 * - タグは Badge と同じトークンサイズ（小さめ・角丸）で視覚的一貫性
 * - 削除ボタンはタグ内に収め、入力フィールドと明確に区別
 * - フォーカス時にコンテナ全体をリング表示（フィールドと同等の UX）
 * - 候補表示（autocomplete）は Dropdown と同じスタイルで統一
 */

import { useState, useRef, KeyboardEvent, useId } from "react";

interface TagInputProps {
  value?: string[];
  onChange?: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  maxTags?: number;
  separator?: string[]; // デフォルト: Enter, comma
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
}

export function TagInput({
  value = [],
  onChange,
  suggestions = [],
  placeholder = "タグを入力...",
  maxTags,
  separator = ["Enter", ","],
  label,
  disabled = false,
  invalid = false,
}: TagInputProps) {
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const filtered = input.trim()
    ? suggestions.filter(
        (s) =>
          s.toLowerCase().includes(input.toLowerCase()) &&
          !value.includes(s)
      )
    : [];

  function addTag(tag: string) {
    const trimmed = tag.trim();
    if (!trimmed || value.includes(trimmed)) return;
    if (maxTags && value.length >= maxTags) return;
    onChange?.([...value, trimmed]);
    setInput("");
  }

  function removeTag(tag: string) {
    onChange?.(value.filter((t) => t !== tag));
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (separator.includes(e.key) || e.key === "Enter") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && input === "" && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-slate-600">
          {label}
          {maxTags && (
            <span className="ml-1 text-slate-400">
              ({value.length}/{maxTags})
            </span>
          )}
        </label>
      )}

      <div className="relative">
        <div
          className={[
            "flex flex-wrap gap-1.5 rounded-md border bg-white px-2.5 py-2 cursor-text",
            "transition-colors",
            focused
              ? "border-blue-500 ring-1 ring-blue-500"
              : invalid
              ? "border-red-400"
              : "border-slate-300 hover:border-slate-400",
            disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : "",
          ].join(" ")}
          onClick={() => inputRef.current?.focus()}
        >
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800"
            >
              {tag}
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
                  aria-label={`${tag} を削除`}
                  className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-blue-500 hover:bg-blue-200 hover:text-blue-900 focus:outline-none"
                >
                  <svg viewBox="0 0 10 10" fill="currentColor" className="h-2.5 w-2.5" aria-hidden="true">
                    <path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </span>
          ))}

          <input
            id={id}
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => setFocused(true)}
            onBlur={() => { setFocused(false); }}
            disabled={disabled || (!!maxTags && value.length >= maxTags)}
            placeholder={value.length === 0 ? placeholder : ""}
            className="min-w-[80px] flex-1 border-none bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>

        {/* サジェスト候補 */}
        {focused && filtered.length > 0 && (
          <ul
            role="listbox"
            className="absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-lg"
          >
            {filtered.map((s) => (
              <li key={s} role="option" aria-selected={false}>
                <button
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); addTag(s); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// 使用例:
// const [tags, setTags] = useState(["React", "TypeScript"]);
// <TagInput
//   label="技術スタック"
//   value={tags}
//   onChange={setTags}
//   suggestions={["React", "TypeScript", "Next.js", "Tailwind", "Vite"]}
//   maxTags={8}
// />
