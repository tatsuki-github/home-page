/**
 * NumberInput — 増減ボタン付き数値入力
 *
 * 設計原則（Refactoring UI §2 フォーム入力 / ui-design / ux-psychology）:
 * - Input と同スタイルで統一感（ボーダー・フォーカスリング・エラー表示）
 * - +/- ボタンを input の両端に配置してコンパクトに収める
 * - min / max に達したらボタンを自動で無効化
 * - ネイティブのスピナー（矢印）を非表示にして外観を統一
 *
 * アクセシビリティ（WCAG AA / Fitts's Law / ux-psychology）:
 * - Fitts's Law: +/- ボタンは min-h-[44px] min-w-[44px] でタッチターゲット確保
 * - aria-valuemin / aria-valuemax / aria-valuenow で支援技術にスケールを伝える
 * - ラベルは上部配置（gap-2 でラベル〜フィールド間のスペーシング）
 * - インラインエラーは role="alert" で即時通知
 */

import { forwardRef, useId } from "react";

interface NumberInputProps {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      onChange,
      min,
      max,
      step = 1,
      label,
      hint,
      error,
      disabled = false,
      placeholder = "0",
      className = "",
    },
    ref
  ) => {
    const id = useId();
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasError = Boolean(error);

    const clamp = (v: number): number => {
      let result = v;
      if (min !== undefined) result = Math.max(min, result);
      if (max !== undefined) result = Math.min(max, result);
      return result;
    };

    const handleDecrement = () => {
      onChange?.(clamp((value ?? 0) - step));
    };

    const handleIncrement = () => {
      onChange?.(clamp((value ?? 0) + step));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (raw === "") {
        onChange?.(min ?? 0);
        return;
      }
      const parsed = parseFloat(raw);
      if (!isNaN(parsed)) onChange?.(clamp(parsed));
    };

    const canDecrement =
      !disabled && (min === undefined || (value ?? 0) > min);
    const canIncrement =
      !disabled && (max === undefined || (value ?? 0) < max);

    // aria-describedby の組み立て
    const describedBy = [
      error ? errorId : null,
      hint && !error ? hintId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <div
        className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
      >
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-slate-700">
            {label}
          </label>
        )}

        {/* スピナー付きフィールド全体 */}
        <div
          role="group"
          aria-labelledby={label ? undefined : undefined}
          className="relative flex items-stretch"
        >
          {/* 減算ボタン — Fitts's Law: 44px以上のタッチターゲット */}
          <button
            type="button"
            onClick={handleDecrement}
            disabled={!canDecrement}
            aria-label={`${step}減らす`}
            className={[
              // 44px タッチターゲット確保（h-full + min-h-[44px]）
              "flex min-h-[44px] min-w-[44px] items-center justify-center",
              "border rounded-l-md transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
              hasError
                ? "border-red-400 text-red-500"
                : "border-slate-300 text-slate-500",
              canDecrement
                ? "hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                : "opacity-40 cursor-not-allowed bg-slate-50",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 12H4"
              />
            </svg>
          </button>

          {/* 数値入力 — aria-valuemin/max/now でスケールを伝える */}
          <input
            ref={ref}
            id={id}
            type="number"
            value={value ?? ""}
            onChange={handleChange}
            disabled={disabled}
            placeholder={placeholder}
            min={min}
            max={max}
            step={step}
            role="spinbutton"
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={value !== undefined ? String(value) : undefined}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={[
              "min-h-[44px] w-full px-3 py-2 text-center text-sm border-y bg-white",
              "focus:outline-none focus-visible:z-10 focus-visible:ring-1 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              // ネイティブスピナーを非表示
              "[appearance:textfield]",
              "[&::-webkit-outer-spin-button]:appearance-none",
              "[&::-webkit-inner-spin-button]:appearance-none",
              hasError
                ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500"
                : "border-slate-300 focus-visible:border-blue-500 focus-visible:ring-blue-500",
            ]
              .filter(Boolean)
              .join(" ")}
          />

          {/* 加算ボタン — Fitts's Law: 44px以上のタッチターゲット */}
          <button
            type="button"
            onClick={handleIncrement}
            disabled={!canIncrement}
            aria-label={`${step}増やす`}
            className={[
              // 44px タッチターゲット確保
              "flex min-h-[44px] min-w-[44px] items-center justify-center",
              "border rounded-r-md transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
              hasError
                ? "border-red-400 text-red-500"
                : "border-slate-300 text-slate-500",
              canIncrement
                ? "hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                : "opacity-40 cursor-not-allowed bg-slate-50",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>
        </div>

        {/* ヒント / エラー（Doherty Threshold: インラインで即時表示） */}
        {hint && !hasError && (
          <p id={hintId} className="text-xs text-slate-500">
            {hint}
          </p>
        )}
        {hasError && (
          <p id={errorId} className="text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

NumberInput.displayName = "NumberInput";

// 使用例:
// const [count, setCount] = useState(1);
// <NumberInput
//   label="数量"
//   value={count}
//   onChange={setCount}
//   min={1}
//   max={99}
//   step={1}
// />
//
// // 小数点対応（ステップ 0.1）
// <NumberInput
//   label="評価点"
//   value={score}
//   onChange={setScore}
//   min={0}
//   max={5}
//   step={0.5}
//   hint="0〜5の範囲で入力"
// />
