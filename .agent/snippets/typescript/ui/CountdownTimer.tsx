/**
 * CountdownTimer — カウントダウンタイマー
 *
 * 設計原則（Refactoring UI）:
 * - 数値は大きく・等幅（tabular-nums）で視覚的な安定感
 * - セパレーター（:）は薄い色で数値より目立たせない
 * - 残り時間が少ない場合（警告）は Red 系カラーに切り替え
 * - 完了状態は明確なビジュアル変化で通知
 * - ラベル（日/時/分/秒）は数値より小さく控えめに
 */

import { useEffect, useState, useCallback, useRef } from "react";

interface CountdownTimerProps {
  targetDate?: Date; // 目標日時（指定するとその時刻までカウントダウン）
  duration?: number; // 秒数（targetDate がない場合）
  onComplete?: () => void;
  warningThreshold?: number; // 警告に切り替える残り秒数（デフォルト: 60）
  showDays?: boolean;
  showHours?: boolean;
  size?: "sm" | "md" | "lg";
  autoStart?: boolean;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number; // 残り秒数
}

function calcTimeLeft(target: Date): TimeLeft {
  const diff = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));
  return {
    days: Math.floor(diff / 86400),
    hours: Math.floor((diff % 86400) / 3600),
    minutes: Math.floor((diff % 3600) / 60),
    seconds: diff % 60,
    total: diff,
  };
}

const sizeClasses = {
  sm: { digit: "text-2xl", label: "text-[10px]", sep: "text-xl", unit: "w-10" },
  md: { digit: "text-4xl", label: "text-xs", sep: "text-3xl", unit: "w-14" },
  lg: { digit: "text-6xl", label: "text-sm", sep: "text-5xl", unit: "w-20" },
};

export function CountdownTimer({
  targetDate,
  duration,
  onComplete,
  warningThreshold = 60,
  showDays = true,
  showHours = true,
  size = "md",
  autoStart = true,
  className = "",
}: CountdownTimerProps) {
  const [target] = useState<Date>(() => {
    if (targetDate) return targetDate;
    if (duration) return new Date(Date.now() + duration * 1000);
    return new Date(Date.now() + 60 * 1000); // デフォルト1分
  });

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calcTimeLeft(target));
  const [running, setRunning] = useState(autoStart);
  const [completed, setCompleted] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!running || completed) return;

    const interval = setInterval(() => {
      const tl = calcTimeLeft(target);
      setTimeLeft(tl);
      if (tl.total <= 0 && !completedRef.current) {
        completedRef.current = true;
        setCompleted(true);
        setRunning(false);
        onComplete?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [running, completed, target, onComplete]);

  const isWarning = timeLeft.total <= warningThreshold && timeLeft.total > 0;
  const sc = sizeClasses[size];

  const digitColor = completed
    ? "text-slate-400"
    : isWarning
    ? "text-red-600"
    : "text-slate-900";

  function pad(n: number) {
    return String(n).padStart(2, "0");
  }

  const units: { value: number; label: string; show: boolean }[] = [
    { value: timeLeft.days, label: "日", show: showDays },
    { value: timeLeft.hours, label: "時", show: showHours },
    { value: timeLeft.minutes, label: "分", show: true },
    { value: timeLeft.seconds, label: "秒", show: true },
  ].filter((u) => u.show);

  return (
    <div
      className={`inline-flex flex-col items-center gap-3 ${className}`}
      role="timer"
      aria-live="off"
      aria-atomic="true"
      aria-label={
        completed
          ? "タイマー終了"
          : `残り ${timeLeft.days}日 ${timeLeft.hours}時間 ${timeLeft.minutes}分 ${timeLeft.seconds}秒`
      }
    >
      <div className="flex items-end gap-1">
        {units.map((unit, i) => (
          <div key={unit.label} className="flex items-end gap-1">
            {/* 数値 */}
            <div className={`flex flex-col items-center ${sc.unit}`}>
              <span
                className={[
                  "font-bold tabular-nums leading-none transition-colors duration-300",
                  sc.digit,
                  digitColor,
                ].join(" ")}
              >
                {pad(unit.value)}
              </span>
              <span className={`mt-1 font-medium text-slate-400 ${sc.label}`}>
                {unit.label}
              </span>
            </div>
            {/* セパレーター */}
            {i < units.length - 1 && (
              <span
                className={[
                  "mb-5 font-bold text-slate-300",
                  sc.sep,
                ].join(" ")}
                aria-hidden="true"
              >
                :
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 完了メッセージ */}
      {completed && (
        <p className="text-sm font-semibold text-slate-500 animate-pulse">
          時間切れ
        </p>
      )}

      {/* コントロール（duration モードのみ） */}
      {duration && !completed && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {running ? "一時停止" : "再開"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── シンプルなカウントダウン（文字列） ───────────────────────────

interface EventCountdownProps {
  targetDate: Date;
  eventName?: string;
  className?: string;
}

export function EventCountdown({ targetDate, eventName, className = "" }: EventCountdownProps) {
  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      {eventName && (
        <p className="text-sm font-medium text-slate-500">{eventName} まで</p>
      )}
      <CountdownTimer targetDate={targetDate} size="lg" showDays showHours />
    </div>
  );
}

// 使用例:
// // 目標日時までのカウントダウン
// <CountdownTimer targetDate={new Date("2026-12-31T23:59:59")} size="lg" />
//
// // 期間指定（90秒）
// <CountdownTimer duration={90} warningThreshold={30} onComplete={() => alert("時間切れ！")} />
//
// // イベントカウントダウン
// <EventCountdown
//   targetDate={new Date("2026-04-01")}
//   eventName="新年度開始"
// />
