/**
 * Rating — 星評価コンポーネント（入力 / 表示兼用）
 *
 * 設計原則（Refactoring UI §1 視覚的階層）:
 * - 選択済み: Primary カラー（塗りつぶし）
 * - 未選択: Tertiary カラー（薄いグレー）で視覚的階層を明確化
 * - ホバー時にプレビュー表示で操作フィードバック
 * - 半星表示対応（readOnly モード）
 * - ARIA radio パターン準拠
 */

import { KeyboardEvent, useId, useState } from "react";

interface RatingProps {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  /** 値ラベルを表示 */
  showValue?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

const gapMap = {
  sm: "gap-0.5",
  md: "gap-1",
  lg: "gap-1.5",
};

function StarIcon({
  filled,
  half,
  size,
  gradientId,
}: {
  filled: boolean;
  half?: boolean;
  size: string;
  gradientId?: string;
}) {
  if (half && gradientId) {
    return (
      <svg className={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${gradientId})`}
          stroke="currentColor"
          strokeWidth={1.5}
          d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        />
      </svg>
    );
  }

  return (
    <svg
      className={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.5}
      aria-hidden="true"
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

export function Rating({
  value,
  onChange,
  max = 5,
  size = "md",
  readOnly = false,
  showValue = false,
  className = "",
}: RatingProps) {
  const baseId = useId();
  const gradientId = `${baseId}-half-star`;
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayValue = hoverValue ?? value;
  const isInteractive = !readOnly && onChange;

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!isInteractive) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(value + 1, max);
      onChange!(next);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = Math.max(value - 1, 1);
      onChange!(prev);
    }
  }

  return (
    <div
      className={["inline-flex items-center", gapMap[size], className]
        .filter(Boolean)
        .join(" ")}
      role={isInteractive ? "radiogroup" : "img"}
      aria-label={`${value} / ${max} 星`}
      onKeyDown={handleKeyDown}
    >
      {Array.from({ length: max }, (_, i) => {
        const starIndex = i + 1;
        const isFilled = displayValue >= starIndex;
        const isHalf = !isFilled && displayValue >= starIndex - 0.5 && readOnly;

        if (isInteractive) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => onChange(starIndex)}
              onMouseEnter={() => setHoverValue(starIndex)}
              onMouseLeave={() => setHoverValue(null)}
              className={[
                "transition-colors duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm",
                isFilled ? "text-amber-400" : "text-slate-300 hover:text-amber-300",
              ].join(" ")}
              aria-label={`${starIndex}星`}
              role="radio"
              aria-checked={value === starIndex}
            >
              <StarIcon filled={isFilled} size={sizeMap[size]} />
            </button>
          );
        }

        return (
          <span
            key={i}
            className={isFilled || isHalf ? "text-amber-400" : "text-slate-300"}
          >
            <StarIcon filled={isFilled} half={isHalf} size={sizeMap[size]} gradientId={gradientId} />
          </span>
        );
      })}

      {showValue && (
        <span className="ml-1 text-sm font-medium text-slate-600 tabular-nums">
          {value.toFixed(readOnly ? 1 : 0)}
        </span>
      )}
    </div>
  );
}

// 使用例:
// const [rating, setRating] = useState(0);
// <Rating value={rating} onChange={setRating} />
// <Rating value={3.5} readOnly showValue />
