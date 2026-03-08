/**
 * Meter — メーター / ゲージ表示（使用量・達成度の可視化）
 *
 * 設計原則（Refactoring UI §1 視覚的階層 / §4 カラー）:
 * - ProgressBar とは異なり、min/max/低/高の閾値概念を持つ
 * - 閾値に応じてセマンティックカラーを自動切替
 * - ラベル + 現在値 + 最大値のテキスト階層（Primary → Tertiary）
 * - ARIA meter パターン準拠
 */

interface MeterProps {
  value: number;
  min?: number;
  max?: number;
  /** 警告閾値（この値を超えると黄色） */
  warningThreshold?: number;
  /** 危険閾値（この値を超えると赤） */
  dangerThreshold?: number;
  label?: string;
  /** 値のフォーマッタ */
  formatValue?: (value: number, max: number) => string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

function getColor(
  value: number,
  min: number,
  max: number,
  warningThreshold?: number,
  dangerThreshold?: number
): string {
  const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
  const dangerPct = dangerThreshold ?? 90;
  const warningPct = warningThreshold ?? 75;

  if (percent >= dangerPct) return "bg-red-500";
  if (percent >= warningPct) return "bg-yellow-500";
  return "bg-blue-500";
}

export function Meter({
  value,
  min = 0,
  max = 100,
  warningThreshold,
  dangerThreshold,
  label,
  formatValue,
  size = "md",
  className = "",
}: MeterProps) {
  const clampedValue = Math.min(Math.max(value, min), max);
  const percent = max === min ? 0 : ((clampedValue - min) / (max - min)) * 100;
  const barColor = getColor(clampedValue, min, max, warningThreshold, dangerThreshold);

  const displayValue = formatValue
    ? formatValue(clampedValue, max)
    : `${clampedValue} / ${max}`;

  return (
    <div className={["space-y-1.5", className].filter(Boolean).join(" ")}>
      {/* ラベル + 値 */}
      {(label || formatValue !== undefined) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className="text-sm font-medium text-slate-900">
              {label}
            </span>
          )}
          <span className="text-sm text-slate-500 tabular-nums">
            {displayValue}
          </span>
        </div>
      )}

      {/* バー */}
      <div
        role="meter"
        aria-valuenow={clampedValue}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label={label ?? "メーター"}
        className={[
          "w-full rounded-full bg-slate-200 overflow-hidden",
          sizeClasses[size],
        ].join(" ")}
      >
        <div
          className={[
            "h-full rounded-full transition-all duration-500 ease-out",
            barColor,
          ].join(" ")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

// 使用例:
// <Meter
//   label="ストレージ使用量"
//   value={7.2}
//   max={10}
//   warningThreshold={70}
//   dangerThreshold={90}
//   formatValue={(v, max) => `${v} GB / ${max} GB`}
// />
//
// <Meter
//   label="API コール"
//   value={8500}
//   max={10000}
//   formatValue={(v, max) => `${v.toLocaleString()} / ${max.toLocaleString()}`}
// />
