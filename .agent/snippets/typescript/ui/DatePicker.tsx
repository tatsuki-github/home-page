/**
 * DatePicker — Input + カレンダーポップアップの日付選択
 *
 * 設計原則（Refactoring UI）:
 * - Input と同スタイルで統一感を維持（ボーダー・フォーカスリング）
 * - カレンダーはポータルレンダリングで overflow を回避
 * - ビューポート上下どちらにも展開できるよう位置を自動計算
 * - クリアボタン（clearable）で素早くリセット可能
 */

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar } from "./Calendar";

interface DatePickerProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  label?: string;
  hint?: string;
  error?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
}

function formatDate(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "日付を選択",
  label,
  hint,
  error,
  minDate,
  maxDate,
  disabled = false,
  clearable = true,
  className = "",
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({});
  const id = useId();
  const popupId = `${id}-popup`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const hasError = Boolean(error);

  const handleSelect = (date: Date) => {
    onChange?.(date);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(null);
  };

  // ポップアップ位置を計算
  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const above = spaceBelow < 340;
    setPopupStyle({
      position: "fixed",
      left: Math.min(rect.left, window.innerWidth - 288),
      ...(above
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
    });
  }, [open]);

  // 外側クリックで閉じる
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      const popup = document.getElementById(popupId);
      if (
        !triggerRef.current?.contains(e.target as Node) &&
        !popup?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function keyHandler(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [open, popupId]);

  return (
    <div
      className={["flex flex-col gap-1", className].filter(Boolean).join(" ")}
    >
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={[
          "flex items-center justify-between px-3 py-2 text-sm rounded-md border bg-white",
          "transition-colors duration-150 focus:outline-none focus-visible:ring-1",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          hasError
            ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500"
            : "border-slate-300 focus-visible:border-blue-500 focus-visible:ring-blue-500",
        ].join(" ")}
      >
        <span className={value ? "text-slate-900" : "text-slate-400"}>
          {value ? formatDate(value) : placeholder}
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          {clearable && value && (
            <button
              type="button"
              tabIndex={0}
              onClick={handleClear}
              className="flex h-4 w-4 items-center justify-center rounded-full hover:text-slate-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="クリア"
            >
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </span>
      </button>

      {hint && !hasError && (
        <p className="text-xs text-slate-500">{hint}</p>
      )}
      {hasError && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}

      {open &&
        createPortal(
          <div
            id={popupId}
            style={{ ...popupStyle, zIndex: 9999 }}
            role="dialog"
            aria-label="日付を選択"
          >
            <Calendar
              value={value}
              onChange={handleSelect}
              minDate={minDate}
              maxDate={maxDate}
            />
          </div>,
          document.body
        )}
    </div>
  );
}

// 使用例:
// const [date, setDate] = useState<Date | null>(null);
// <DatePicker
//   label="生年月日"
//   value={date}
//   onChange={setDate}
//   maxDate={new Date()}
//   clearable
// />
//
// // 予約日（今日以降のみ選択可）
// <DatePicker
//   label="予約日"
//   value={date}
//   onChange={setDate}
//   minDate={new Date()}
//   placeholder="予約日を選択してください"
//   hint="翌日以降から予約可能です"
// />
