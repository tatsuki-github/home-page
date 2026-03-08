/**
 * InputOTP — 1 文字ずつのOTPコード入力フィールド
 *
 * 設計原則（Refactoring UI）:
 * - 各セルは均一サイズの独立したボックスで視覚的に分かりやすい
 * - 入力後に自動で次のフィールドへフォーカス移動（UX向上）
 * - Backspace で前のフィールドへ戻る
 * - ペースト対応（クリップボードから一括入力）
 * - 入力済みセルを Primary カラーで視覚的強調（視覚的階層）
 */

import { forwardRef, useId, useRef } from "react";

interface InputOTPProps {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  type?: "numeric" | "alphanumeric";
  className?: string;
}

export const InputOTP = forwardRef<HTMLDivElement, InputOTPProps>(
  (
    {
      length = 6,
      value = "",
      onChange,
      disabled = false,
      error,
      label,
      type = "numeric",
      className = "",
    },
    ref
  ) => {
    const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
    const labelId = useId();
    const chars = Array.from({ length }, (_, i) => value[i] ?? "");

    const isValid = (char: string) =>
      type === "numeric" ? /^\d$/.test(char) : /^[a-zA-Z0-9]$/.test(char);

    const update = (index: number, char: string) => {
      const next = chars.map((c, i) => (i === index ? char : c));
      onChange?.(next.join(""));
    };

    const handleInput = (index: number, raw: string) => {
      const char = raw.slice(-1);
      if (!isValid(char)) return;
      update(index, char.toUpperCase());
      if (index < length - 1) inputsRef.current[index + 1]?.focus();
    };

    const handleKeyDown = (
      index: number,
      e: React.KeyboardEvent<HTMLInputElement>
    ) => {
      if (e.key === "Backspace") {
        if (chars[index]) {
          update(index, "");
        } else if (index > 0) {
          update(index - 1, "");
          inputsRef.current[index - 1]?.focus();
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        inputsRef.current[index - 1]?.focus();
      } else if (e.key === "ArrowRight" && index < length - 1) {
        inputsRef.current[index + 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text").replace(/\s/g, "");
      const valid = pasted
        .split("")
        .filter(isValid)
        .map((c) => c.toUpperCase())
        .slice(0, length);
      const next = chars.map((c, i) => valid[i] ?? c);
      onChange?.(next.join(""));
      const lastFilled = Math.min(valid.length, length - 1);
      inputsRef.current[lastFilled]?.focus();
    };

    return (
      <div
        ref={ref}
        className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
      >
        {label && (
          <label id={labelId} className="text-sm font-medium text-slate-700">
            {label}
          </label>
        )}

        <div
          className="flex gap-2"
          onPaste={handlePaste}
          role="group"
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : "コード入力"}
        >
          {chars.map((char, i) => (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              type={type === "numeric" ? "tel" : "text"}
              inputMode={type === "numeric" ? "numeric" : "text"}
              maxLength={1}
              value={char}
              disabled={disabled}
              onChange={(e) => handleInput(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              className={[
                "h-12 w-10 rounded-lg border text-center text-lg font-semibold",
                "transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                error
                  ? "border-red-400 focus:border-red-500 focus:ring-red-400"
                  : "border-slate-300 focus:border-blue-500 focus:ring-blue-400",
                char
                  ? "bg-blue-50 text-blue-700 border-blue-300"
                  : "bg-white text-slate-900",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={`${i + 1} 文字目`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

InputOTP.displayName = "InputOTP";

// 使用例:
// const [code, setCode] = useState("");
//
// // 数字6桁（SMS認証コード）
// <InputOTP
//   label="認証コード"
//   length={6}
//   value={code}
//   onChange={setCode}
//   type="numeric"
// />
//
// // 英数字4桁（招待コード）
// <InputOTP
//   label="招待コード"
//   length={4}
//   value={code}
//   onChange={setCode}
//   type="alphanumeric"
//   error={codeError}
// />
