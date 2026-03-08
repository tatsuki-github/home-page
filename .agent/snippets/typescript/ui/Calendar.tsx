/**
 * Calendar — 月間カレンダー / 日付ピッカー
 *
 * 設計原則（Refactoring UI §視覚的階層 / §スペーシング / §コンポーネント）:
 * - 今日の日付を Primary で強調、選択日を塗りつぶし背景で示す
 * - 当月外の日は Tertiary カラーで視覚的重みを下げる
 * - ヘッダー（月名 + 前後ボタン）は Secondary レベル
 * - 曜日ラベルは Tertiary テキスト（小さく薄い色で控えめに）
 * - セル間のスペーシングは均一グリッドで一貫性を保つ
 * - キーボードナビゲーション（矢印キー）対応で ARIA grid パターン準拠
 * - role="grid" + role="gridcell" で支援技術に構造を伝える
 */

import { useCallback, useId, useMemo, useState, KeyboardEvent } from "react";

// ================================================================
// 型定義
// ================================================================

interface CalendarProps {
  /** 現在選択されている日付 */
  value?: Date | null;
  /** 日付選択時のコールバック */
  onChange?: (date: Date) => void;
  /** 初期表示する年月（未指定なら今日の月） */
  defaultMonth?: Date;
  /** 特定の日付を無効化する判定関数 */
  isDisabled?: (date: Date) => boolean;
  /** 選択可能な最小日付 */
  minDate?: Date;
  /** 選択可能な最大日付 */
  maxDate?: Date;
  /** 週の開始曜日: 0=日曜、1=月曜 */
  weekStartsOn?: 0 | 1;
  /** ロケール表示用の曜日ラベル（weekStartsOn=0 なら日曜始まり） */
  dayLabels?: string[];
  /** ロケール表示用の月ラベル（1–12月） */
  monthLabels?: string[];
  className?: string;
}

// ================================================================
// 日付ユーティリティ（純関数・副作用なし）
// ================================================================

/** 月の日数を取得 */
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** 月の最初の曜日を取得（0=日曜〜6=土曜） */
function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/** 日付が同じかどうか（年月日で比較） */
function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** 日付を正規化（時刻を 00:00:00 に） */
function normalizeDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// デフォルトラベル（日本語）
const DEFAULT_DAY_LABELS_SUN = ["日", "月", "火", "水", "木", "金", "土"];
const DEFAULT_DAY_LABELS_MON = ["月", "火", "水", "木", "金", "土", "日"];
const DEFAULT_MONTH_LABELS = [
  "1月", "2月", "3月", "4月", "5月", "6月",
  "7月", "8月", "9月", "10月", "11月", "12月",
];

// ================================================================
// カレンダーグリッドの生成
// ================================================================

interface CalendarCell {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isDisabled: boolean;
}

function buildCalendarGrid(
  year: number,
  month: number,
  selected: Date | null,
  today: Date,
  weekStartsOn: 0 | 1,
  isDisabled: (date: Date) => boolean,
): CalendarCell[][] {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayRaw = getFirstDayOfMonth(year, month);

  // weekStartsOn 調整
  const offset = (firstDayRaw - weekStartsOn + 7) % 7;

  // 前月のはみ出し日
  const prevMonthYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const daysInPrevMonth = getDaysInMonth(prevMonthYear, prevMonth);

  const cells: CalendarCell[] = [];

  // 前月の日
  for (let i = offset - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const date = new Date(prevMonthYear, prevMonth, day);
    cells.push({
      date,
      day,
      isCurrentMonth: false,
      isToday: isSameDay(date, today),
      isSelected: selected !== null && isSameDay(date, selected),
      isDisabled: isDisabled(date),
    });
  }

  // 当月の日
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    cells.push({
      date,
      day,
      isCurrentMonth: true,
      isToday: isSameDay(date, today),
      isSelected: selected !== null && isSameDay(date, selected),
      isDisabled: isDisabled(date),
    });
  }

  // 次月の日（6 行×7列=42 マスになるまで埋める）
  const nextMonthYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const remaining = 42 - cells.length;
  for (let day = 1; day <= remaining; day++) {
    const date = new Date(nextMonthYear, nextMonth, day);
    cells.push({
      date,
      day,
      isCurrentMonth: false,
      isToday: isSameDay(date, today),
      isSelected: selected !== null && isSameDay(date, selected),
      isDisabled: isDisabled(date),
    });
  }

  // 7 日ごとに行にグループ化
  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return weeks;
}

// ================================================================
// メインコンポーネント
// ================================================================

export function Calendar({
  value = null,
  onChange,
  defaultMonth,
  isDisabled: isDisabledProp,
  minDate,
  maxDate,
  weekStartsOn = 0,
  dayLabels,
  monthLabels = DEFAULT_MONTH_LABELS,
  className = "",
}: CalendarProps) {
  const headerId = useId();
  const today = useMemo(() => normalizeDate(new Date()), []);

  const initial = defaultMonth ?? value ?? today;
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [focusedDate, setFocusedDate] = useState<Date | null>(null);

  const resolvedDayLabels =
    dayLabels ?? (weekStartsOn === 1 ? DEFAULT_DAY_LABELS_MON : DEFAULT_DAY_LABELS_SUN);

  // 無効判定関数を統合
  const isDisabled = useCallback(
    (date: Date): boolean => {
      if (isDisabledProp?.(date)) return true;
      if (minDate && date < normalizeDate(minDate)) return true;
      if (maxDate && date > normalizeDate(maxDate)) return true;
      return false;
    },
    [isDisabledProp, minDate, maxDate],
  );

  // value の正規化をメモ化し、Date 参照の変化による useMemo 再計算を防止
  const selectedTimestamp = value ? normalizeDate(value).getTime() : null;
  const selected = useMemo(
    () => (selectedTimestamp !== null ? new Date(selectedTimestamp) : null),
    [selectedTimestamp],
  );

  const weeks = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth, selected, today, weekStartsOn, isDisabled),
    [viewYear, viewMonth, selected, today, weekStartsOn, isDisabled],
  );

  // ================================================================
  // ナビゲーション
  // ================================================================

  const goToPrevMonth = () => {
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  };

  const goToNextMonth = () => {
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  };

  const goToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  // ================================================================
  // キーボードナビゲーション
  // ================================================================

  const handleKeyDown = (e: KeyboardEvent<HTMLTableElement>) => {
    const current = focusedDate ?? selected ?? today;
    let next: Date | null = null;

    switch (e.key) {
      case "ArrowLeft":
        next = new Date(current.getFullYear(), current.getMonth(), current.getDate() - 1);
        break;
      case "ArrowRight":
        next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1);
        break;
      case "ArrowUp":
        next = new Date(current.getFullYear(), current.getMonth(), current.getDate() - 7);
        break;
      case "ArrowDown":
        next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 7);
        break;
      case "Home":
        next = new Date(current.getFullYear(), current.getMonth(), 1);
        break;
      case "End":
        next = new Date(
          current.getFullYear(),
          current.getMonth(),
          getDaysInMonth(current.getFullYear(), current.getMonth()),
        );
        break;
      case "Enter":
      case " ":
        if (!isDisabled(current)) {
          onChange?.(current);
        }
        e.preventDefault();
        return;
      default:
        return;
    }

    e.preventDefault();

    if (next) {
      setFocusedDate(next);
      // ビュー月を追従させる（disabled な日にもフォーカス移動は許可し、選択のみブロック）
      if (next.getMonth() !== viewMonth || next.getFullYear() !== viewYear) {
        setViewMonth(next.getMonth());
        setViewYear(next.getFullYear());
      }
    }
  };

  // ================================================================
  // セルスタイル
  // ================================================================

  const getCellClasses = (cell: CalendarCell): string => {
    const isFocused = focusedDate !== null && isSameDay(cell.date, focusedDate);

    return [
      "relative flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors duration-100",
      cell.isDisabled
        ? "text-slate-300 cursor-not-allowed"
        : "cursor-pointer",
      // 当月外
      !cell.isCurrentMonth && !cell.isDisabled
        ? "text-slate-300"
        : "",
      // 通常の当月日
      cell.isCurrentMonth && !cell.isSelected && !cell.isToday && !cell.isDisabled
        ? "text-slate-700 hover:bg-slate-100"
        : "",
      // 今日
      cell.isToday && !cell.isSelected
        ? "font-semibold text-blue-600 ring-1 ring-blue-200"
        : "",
      // 選択中
      cell.isSelected
        ? "bg-blue-600 text-white font-semibold hover:bg-blue-700"
        : "",
      // フォーカス
      isFocused
        ? "ring-2 ring-blue-500 ring-offset-1"
        : "",
    ]
      .filter(Boolean)
      .join(" ");
  };

  // ================================================================
  // レンダリング
  // ================================================================

  return (
    <div
      className={["inline-block rounded-xl border border-slate-200 bg-white p-4 shadow-sm", className]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ヘッダー: 前後ナビ + 月表示 */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={goToPrevMonth}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="前の月"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          type="button"
          onClick={goToToday}
          className="text-sm font-semibold text-slate-800 hover:text-blue-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded px-2 py-1"
          id={headerId}
          aria-live="polite"
        >
          {viewYear}年{monthLabels[viewMonth]}
        </button>

        <button
          type="button"
          onClick={goToNextMonth}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="次の月"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* カレンダーグリッド */}
      <table
        role="grid"
        aria-labelledby={headerId}
        onKeyDown={handleKeyDown}
        className="w-full border-collapse"
      >
        <thead>
          <tr>
            {resolvedDayLabels.map((label, i) => (
              <th
                key={i}
                scope="col"
                className="pb-2 text-center text-xs font-medium text-slate-400"
                aria-label={label}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((cell, ci) => {
                const isFocused = focusedDate !== null && isSameDay(cell.date, focusedDate);
                const isTabTarget =
                  (focusedDate !== null && isFocused) ||
                  (focusedDate === null && cell.isSelected) ||
                  (focusedDate === null && !selected && cell.isToday && cell.isCurrentMonth);

                return (
                  <td
                    key={ci}
                    role="gridcell"
                    aria-selected={cell.isSelected || undefined}
                    aria-disabled={cell.isDisabled || undefined}
                    className="p-0.5 text-center"
                  >
                    <button
                      type="button"
                      tabIndex={isTabTarget ? 0 : -1}
                      disabled={cell.isDisabled}
                      onClick={() => {
                        if (!cell.isDisabled) {
                          setFocusedDate(cell.date);
                          onChange?.(cell.date);
                        }
                      }}
                      className={getCellClasses(cell)}
                      aria-label={`${cell.date.getFullYear()}年${cell.date.getMonth() + 1}月${cell.date.getDate()}日`}
                    >
                      {cell.day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 使用例:
// // 基本
// const [date, setDate] = useState<Date | null>(null);
// <Calendar value={date} onChange={setDate} />
//
// // 月曜始まり + 日付範囲制限
// <Calendar
//   value={date}
//   onChange={setDate}
//   weekStartsOn={1}
//   minDate={new Date(2024, 0, 1)}
//   maxDate={new Date(2024, 11, 31)}
// />
//
// // 特定日付を無効化（土日を無効）
// <Calendar
//   value={date}
//   onChange={setDate}
//   isDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
// />
