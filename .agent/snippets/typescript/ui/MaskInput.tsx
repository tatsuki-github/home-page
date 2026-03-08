/**
 * MaskInput — マスク入力（電話番号 / クレジットカード / 郵便番号など）
 *
 * 設計原則（Refactoring UI）:
 * - マスクのプレースホルダー文字は控えめな色（Slate 400）で入力済み値と区別
 * - フォーカス時は通常のInputと同じリングスタイルで統一
 * - エラー状態はボーダー色 + エラーメッセージのセットで表示
 * - マスクは宣言的パターン（'9': 数字, 'a': 英字, '*': 任意）
 */

import { useState, ChangeEvent, KeyboardEvent, ClipboardEvent, useId } from "react";

type MaskPreset = "phone-jp" | "phone-us" | "credit-card" | "postal-jp" | "date" | "time";

interface MaskInputProps {
  mask?: string; // 例: "999-9999-9999", "9999 9999 9999 9999"
  preset?: MaskPreset;
  value?: string;
  onChange?: (raw: string, masked: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

const PRESETS: Record<MaskPreset, string> = {
  "phone-jp": "999-9999-9999",
  "phone-us": "(999) 999-9999",
  "credit-card": "9999 9999 9999 9999",
  "postal-jp": "999-9999",
  "date": "9999/99/99",
  "time": "99:99",
};

const MASK_CHARS: Record<string, RegExp> = {
  "9": /\d/,
  "a": /[a-zA-Z]/,
  "*": /[a-zA-Z0-9]/,
};

function applyMask(raw: string, mask: string): { masked: string; placeholder: string } {
  let masked = "";
  let rawIdx = 0;

  for (let i = 0; i < mask.length && rawIdx < raw.length; i++) {
    const mc = mask[i];
    const re = MASK_CHARS[mc];
    if (re) {
      if (re.test(raw[rawIdx])) {
        masked += raw[rawIdx];
        rawIdx++;
      } else {
        rawIdx++;
        i--;
      }
    } else {
      masked += mc;
    }
  }

  let placeholder = "";
  for (let i = masked.length; i < mask.length; i++) {
    const mc = mask[i];
    placeholder += MASK_CHARS[mc] ? "_" : mc;
  }

  return { masked, placeholder };
}

function extractRaw(masked: string, mask: string): string {
  let raw = "";
  for (let i = 0; i < Math.min(masked.length, mask.length); i++) {
    if (MASK_CHARS[mask[i]]) {
      raw += masked[i] ?? "";
    }
  }
  return raw;
}

export function MaskInput({
  mask: maskProp,
  preset,
  value = "",
  onChange,
  placeholder,
  label,
  error,
  hint,
  disabled = false,
  className = "",
}: MaskInputProps) {
  const mask = maskProp ?? (preset ? PRESETS[preset] : "");
  const id = useId();

  const { masked, placeholder: maskPlaceholder } = applyMask(value, mask);
  const displayValue = masked;
  const displayPlaceholder = placeholder ?? (mask ? maskPlaceholder : "");

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target.value;
    // 入力から生の数値/文字のみ抽出してマスク適用
    const rawInput = input.replace(/[\s\-\/\(\)]/g, "");
    const { masked: newMasked } = applyMask(rawInput, mask);
    const newRaw = extractRaw(newMasked, mask);
    onChange?.(newRaw, newMasked);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Backspace: マスク文字をスキップして削除
    if (e.key === "Backspace" && displayValue.length > 0) {
      const lastChar = displayValue[displayValue.length - 1];
      if (!MASK_CHARS[mask[displayValue.length - 1]]) {
        // 最後がマスク文字ならスキップして数字まで削る
        e.preventDefault();
        const raw = extractRaw(displayValue, mask);
        const newRaw = raw.slice(0, -1);
        const { masked: newMasked } = applyMask(newRaw, mask);
        onChange?.(newRaw, newMasked);
      }
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    const { masked: newMasked } = applyMask(pasted, mask);
    const newRaw = extractRaw(newMasked, mask);
    onChange?.(newRaw, newMasked);
  }

  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-slate-600">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={displayPlaceholder || placeholder}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
          className={[
            "w-full rounded-md border px-3 py-2 font-mono text-sm text-slate-900",
            "placeholder:text-slate-400 placeholder:font-mono",
            "transition-colors focus:outline-none focus:ring-1",
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-500"
              : "border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-500",
            disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : "bg-white",
          ].join(" ")}
        />
      </div>

      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1 text-xs text-red-600">
          <svg className="h-3.5 w-3.5 flex-shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 1a7 7 0 110 14A7 7 0 018 1zm0 3a.75.75 0 00-.75.75v3.5a.75.75 0 001.5 0v-3.5A.75.75 0 008 4zm0 8a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
          {error}
        </p>
      )}

      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

// 使用例:
// const [phone, setPhone] = useState("");
// <MaskInput
//   preset="phone-jp"
//   label="電話番号"
//   value={phone}
//   onChange={(raw, masked) => setPhone(raw)}
//   hint="ハイフンは自動で入力されます"
// />
//
// <MaskInput
//   preset="credit-card"
//   label="クレジットカード番号"
//   value={card}
//   onChange={(raw) => setCard(raw)}
//   error={cardError}
// />
//
// <MaskInput
//   mask="9999-99-99"
//   label="生年月日"
//   value={dob}
//   onChange={(raw) => setDob(raw)}
//   placeholder="YYYY-MM-DD"
// />
