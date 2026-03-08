/**
 * Textarea — 複数行テキスト入力（Input と同一スタイルシステム）
 *
 * 設計原則（Refactoring UI）:
 * - Input と統一感のあるスタイル
 * - 文字数カウンター（上限あり）
 * - 自動高さ調整（autoResize）オプション
 * - アクセシブルなエラー / ヒント表示
 *
 * スペーシング・タイポ: ラベル〜フィールド gap-2（8px）、text-sm/text-xs 階層
 */

import {
  forwardRef,
  TextareaHTMLAttributes,
  useId,
  useRef,
  useEffect,
  ChangeEvent,
} from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  maxLength?: number;
  /** 入力に合わせて高さを自動調整する */
  autoResize?: boolean;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      hint,
      error,
      maxLength,
      autoResize = false,
      showCount = false,
      id: propId,
      className = "",
      disabled,
      value,
      defaultValue,
      onChange,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = propId ?? generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasError = Boolean(error);

    const internalRef = useRef<HTMLTextAreaElement>(null);
    const textareaRef = (ref as React.RefObject<HTMLTextAreaElement>) ?? internalRef;

    const currentLength =
      typeof value === "string" ? value.length : 0;

    function adjustHeight() {
      const el = textareaRef.current;
      if (!el || !autoResize) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }

    useEffect(() => {
      adjustHeight();
    }, [value, autoResize]);

    function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
      adjustHeight();
      onChange?.(e);
    }

    return (
      <div className="flex flex-col gap-2">
        {label && (
          <div className="flex items-center justify-between">
            <label htmlFor={id} className="text-sm font-medium text-slate-700">
              {label}
              {props.required && (
                <span className="ml-1 text-red-500" aria-hidden="true">*</span>
              )}
            </label>
            {(showCount || maxLength) && (
              <span
                className={[
                  "text-xs tabular-nums",
                  maxLength && currentLength > maxLength * 0.9
                    ? "text-red-500"
                    : "text-slate-400",
                ].join(" ")}
                aria-live="polite"
              >
                {currentLength}
                {maxLength ? `/${maxLength}` : ""}
              </span>
            )}
          </div>
        )}

        <textarea
          ref={textareaRef}
          id={id}
          rows={rows}
          disabled={disabled}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-invalid={hasError}
          aria-describedby={
            [hasError ? errorId : null, hint ? hintId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={[
            "w-full resize-y text-sm text-slate-900 placeholder:text-slate-400",
            "border border-slate-300 rounded-md px-3 py-2 outline-none",
            "transition-colors duration-150",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-50",
            autoResize ? "resize-none overflow-hidden" : "resize-y",
            hasError
              ? "border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500"
              : "focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />

        {hint && !hasError && (
          <p id={hintId} className="text-xs text-slate-500">{hint}</p>
        )}
        {hasError && (
          <p id={errorId} className="text-xs text-red-600" role="alert">{error}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

// 使用例:
// <Textarea
//   label="自己紹介"
//   placeholder="自由に記入してください..."
//   maxLength={500}
//   showCount
//   autoResize
//   hint="500文字以内で入力してください"
// />
