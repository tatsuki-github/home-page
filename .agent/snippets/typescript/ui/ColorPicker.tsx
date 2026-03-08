/**
 * ColorPicker — スウォッチ選択 + カスタムカラー入力
 *
 * 設計原則（Refactoring UI）:
 * - プリセットスウォッチは十分なサイズ（32px以上）でタップしやすく
 * - 選択状態は白のチェックマーク or リングで明示
 * - カスタム入力は hex 値で表示（ユーザーが理解しやすい）
 * - Popover 内に収めてフォームの煩雑さを避ける
 */

import { useState, useRef, useEffect } from "react";

const DEFAULT_SWATCHES = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899",
  "#64748b", "#0f172a", "#ffffff", "#f8fafc",
];

interface ColorPickerProps {
  value?: string;
  onChange?: (color: string) => void;
  swatches?: string[];
  label?: string;
  disabled?: boolean;
}

function isValidHex(s: string) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s);
}

export function ColorPicker({
  value = "#3b82f6",
  onChange,
  swatches = DEFAULT_SWATCHES,
  label,
  disabled = false,
}: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [hex, setHex] = useState(value);
  const [inputVal, setInputVal] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHex(value);
    setInputVal(value);
  }, [value]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function selectColor(color: string) {
    setHex(color);
    setInputVal(color);
    onChange?.(color);
  }

  function handleHexInput(raw: string) {
    const val = raw.startsWith("#") ? raw : `#${raw}`;
    setInputVal(val);
    if (isValidHex(val)) {
      selectColor(val);
    }
  }

  return (
    <div ref={containerRef} className="relative inline-flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-slate-600">{label}</label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setOpen((o) => !o)}
        disabled={disabled}
        aria-label={`カラー選択: ${hex}`}
        className={[
          "inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2",
          "text-sm text-slate-700 shadow-sm",
          "hover:border-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
        ].join(" ")}
      >
        <span
          className="h-5 w-5 rounded-sm border border-slate-200 shadow-inner flex-shrink-0"
          style={{ backgroundColor: hex }}
        />
        <span className="font-mono text-xs">{hex}</span>
        <svg className="h-4 w-4 text-slate-400 ml-auto" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-1.5 z-50 w-56 rounded-lg border border-slate-200 bg-white p-3 shadow-xl"
          role="dialog"
          aria-label="カラーピッカー"
        >
          {/* スウォッチグリッド */}
          <div className="grid grid-cols-6 gap-1.5 mb-3">
            {swatches.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => selectColor(color)}
                aria-label={color}
                className="relative h-8 w-8 rounded-md border border-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-blue-500"
                style={{ backgroundColor: color }}
              >
                {hex === color && (
                  <svg
                    className="absolute inset-0 m-auto h-4 w-4 drop-shadow"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M3 8l4 4 6-7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          {/* カスタム Hex 入力 */}
          <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
            <span
              className="h-7 w-7 flex-shrink-0 rounded-md border border-slate-200"
              style={{ backgroundColor: isValidHex(inputVal) ? inputVal : hex }}
            />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => handleHexInput(e.target.value)}
              maxLength={7}
              placeholder="#000000"
              className="flex-1 min-w-0 rounded-md border border-slate-300 px-2 py-1 font-mono text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {/* ネイティブカラーピッカー */}
            <label className="cursor-pointer" title="ブラウザカラーピッカーを開く">
              <input
                type="color"
                value={isValidHex(hex) ? hex : "#000000"}
                onChange={(e) => selectColor(e.target.value)}
                className="sr-only"
              />
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white hover:bg-slate-50">
                <svg className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a10 10 0 0110 10" stroke="red" />
                  <path d="M22 12a10 10 0 01-10 10" stroke="blue" />
                  <path d="M12 22A10 10 0 012 12" stroke="green" />
                  <path d="M2 12A10 10 0 0112 2" stroke="yellow" />
                </svg>
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

// 使用例:
// const [color, setColor] = useState("#3b82f6");
// <ColorPicker label="アクセントカラー" value={color} onChange={setColor} />
// <ColorPicker swatches={["#ef4444","#22c55e","#3b82f6"]} value={color} onChange={setColor} />
