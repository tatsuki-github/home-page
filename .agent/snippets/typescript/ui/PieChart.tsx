/**
 * PieChart — 円グラフ / ドーナツグラフ（SVG ベース）
 *
 * 設計原則（Refactoring UI）:
 * - スライスはアクセシブルなカラーパレット（色覚異常対応）
 * - ドーナツ中央に合計値や主要指標を表示可能
 * - 凡例で値・パーセンテージを一覧表示
 *
 * UX（Von Restorff）:
 * - ホバー時に対象スライスを拡大して強調
 * - 凡例ホバーとスライスホバーを連動
 */

import { useState } from "react";

// ================================================================
// Types
// ================================================================

interface PieSlice {
  label: string;
  value: number;
  color?: string;
}

type PieVariant = "pie" | "donut";

interface PieChartProps {
  data: PieSlice[];
  variant?: PieVariant;
  size?: number;
  /** ドーナツ中央の主要指標値（例: "72%"） */
  innerValue?: string;
  /** ドーナツ中央のラベル（例: "完了率"） */
  innerLabel?: string;
  showLegend?: boolean;
  showPercent?: boolean;
  className?: string;
}

// ================================================================
// Constants
// ================================================================

const DEFAULT_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
  "#84cc16",
  "#ec4899",
  "#6366f1",
];

// ================================================================
// Helpers
// ================================================================

function polarToXY(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): [number, number] {
  // Start from top (−90°) and go clockwise
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function buildSlicePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  endDeg: number
): string {
  const span = endDeg - startDeg;

  // Near-full-circle: draw as two arcs
  if (span >= 359.99) {
    const [x1, y1] = polarToXY(cx, cy, outerR, 0);
    const [x2, y2] = polarToXY(cx, cy, outerR, 180);
    if (innerR === 0) {
      return `M${x1},${y1} A${outerR},${outerR} 0 1 1 ${x2},${y2} A${outerR},${outerR} 0 1 1 ${x1},${y1} Z`;
    }
    const [ix1, iy1] = polarToXY(cx, cy, innerR, 180);
    const [ix2, iy2] = polarToXY(cx, cy, innerR, 0);
    return [
      `M${x1},${y1}`,
      `A${outerR},${outerR} 0 1 1 ${x2},${y2}`,
      `A${outerR},${outerR} 0 1 1 ${x1},${y1}`,
      `M${ix1},${iy1}`,
      `A${innerR},${innerR} 0 1 0 ${ix2},${iy2}`,
      `A${innerR},${innerR} 0 1 0 ${ix1},${iy1}`,
      `Z`,
    ].join(" ");
  }

  const large = span > 180 ? 1 : 0;
  const [osx, osy] = polarToXY(cx, cy, outerR, startDeg);
  const [oex, oey] = polarToXY(cx, cy, outerR, endDeg);

  if (innerR === 0) {
    // Pie slice: center → outer arc
    return [
      `M${cx.toFixed(2)},${cy.toFixed(2)}`,
      `L${osx.toFixed(2)},${osy.toFixed(2)}`,
      `A${outerR},${outerR} 0 ${large} 1 ${oex.toFixed(2)},${oey.toFixed(2)}`,
      `Z`,
    ].join(" ");
  }

  // Donut slice: outer arc → inner arc (reverse)
  const [iex, iey] = polarToXY(cx, cy, innerR, endDeg);
  const [isx, isy] = polarToXY(cx, cy, innerR, startDeg);
  return [
    `M${osx.toFixed(2)},${osy.toFixed(2)}`,
    `A${outerR},${outerR} 0 ${large} 1 ${oex.toFixed(2)},${oey.toFixed(2)}`,
    `L${iex.toFixed(2)},${iey.toFixed(2)}`,
    `A${innerR},${innerR} 0 ${large} 0 ${isx.toFixed(2)},${isy.toFixed(2)}`,
    `Z`,
  ].join(" ");
}

// ================================================================
// Component
// ================================================================

export function PieChart({
  data,
  variant = "pie",
  size = 260,
  innerValue,
  innerLabel,
  showLegend = true,
  showPercent = true,
  className = "",
}: PieChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const total = data.reduce((sum, d) => sum + d.value, 0);

  if (total === 0 || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-200 text-slate-400 text-sm"
        style={{ width: size, height: size }}
      >
        データなし
      </div>
    );
  }

  const cx = size / 2;
  const cy = size / 2;
  const baseOuterR = size / 2 - 8;
  const innerR = variant === "donut" ? baseOuterR * 0.55 : 0;

  // Build slices
  let currentAngle = 0;
  const slices = data.map((d, i) => {
    const pct = d.value / total;
    const startDeg = currentAngle;
    const endDeg = currentAngle + pct * 360;
    currentAngle = endDeg;
    const isHovered = hoveredIndex === i;
    const outerR = isHovered ? baseOuterR * 1.04 : baseOuterR;
    const color = d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
    return {
      label: d.label,
      value: d.value,
      pct,
      startDeg,
      endDeg,
      color,
      path: buildSlicePath(cx, cy, outerR, innerR, startDeg, endDeg),
    };
  });

  const hovered = hoveredIndex !== null ? slices[hoveredIndex] : null;

  return (
    <div
      className={["inline-flex flex-col items-center", className].filter(Boolean).join(" ")}
    >
      <svg
        role="img"
        aria-label={`${variant === "donut" ? "ドーナツ" : "円"}グラフ: 合計 ${total.toLocaleString()}`}
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        onMouseLeave={() => setHoveredIndex(null)}
        style={{ overflow: "visible" }}
      >
        {/* Slices */}
        {slices.map((s, i) => (
          <path
            key={i}
            d={s.path}
            fill={s.color}
            stroke="white"
            strokeWidth={2}
            style={{ transition: "d 0.15s ease, opacity 0.1s" }}
            className="cursor-pointer focus:outline-none focus-visible:ring-2"
            tabIndex={0}
            role="button"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            onFocus={() => setHoveredIndex(i)}
            onBlur={() => setHoveredIndex(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setHoveredIndex(i);
            }}
            aria-label={`${s.label}: ${s.value.toLocaleString()} (${(s.pct * 100).toFixed(1)}%)`}
          />
        ))}

        {/* Center content (donut) */}
        {variant === "donut" && (
          <g pointerEvents="none">
            {hovered ? (
              <>
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={hovered.color}
                  fontSize={18}
                  fontWeight={700}
                  className="tabular-nums"
                >
                  {(hovered.pct * 100).toFixed(1)}%
                </text>
                <text
                  x={cx}
                  y={cy + 12}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#64748b"
                  fontSize={11}
                >
                  {hovered.label}
                </text>
              </>
            ) : (
              <>
                {innerValue && (
                  <text
                    x={cx}
                    y={cy - (innerLabel ? 9 : 0)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#0f172a"
                    fontSize={22}
                    fontWeight={700}
                    className="tabular-nums"
                  >
                    {innerValue}
                  </text>
                )}
                {innerLabel && (
                  <text
                    x={cx}
                    y={cy + (innerValue ? 17 : 0)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#64748b"
                    fontSize={12}
                  >
                    {innerLabel}
                  </text>
                )}
                {!innerValue && !innerLabel && (
                  <>
                    <text
                      x={cx}
                      y={cy - 9}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#0f172a"
                      fontSize={20}
                      fontWeight={700}
                      className="tabular-nums"
                    >
                      {total.toLocaleString()}
                    </text>
                    <text
                      x={cx}
                      y={cy + 11}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#64748b"
                      fontSize={11}
                    >
                      合計
                    </text>
                  </>
                )}
              </>
            )}
          </g>
        )}
      </svg>

      {/* Legend */}
      {showLegend && (
        <div className="mt-4 w-full space-y-1">
          {slices.map((s, i) => (
            <div
              key={i}
              className={[
                "flex cursor-default items-center justify-between gap-3 rounded-md px-2 py-1 text-sm transition-colors duration-100",
                hoveredIndex === i ? "bg-slate-50" : "",
              ].join(" ")}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="inline-block h-3 w-3 flex-shrink-0 rounded-full"
                  style={{ background: s.color }}
                />
                <span className="truncate text-slate-700">{s.label}</span>
              </div>
              <div className="flex flex-shrink-0 items-center gap-2 text-right">
                <span className="tabular-nums font-medium text-slate-900">
                  {s.value.toLocaleString()}
                </span>
                {showPercent && (
                  <span className="w-12 text-right text-xs tabular-nums text-slate-400">
                    {(s.pct * 100).toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 使用例（円グラフ）:
// <PieChart
//   data={[
//     { label: "製品 A", value: 400 },
//     { label: "製品 B", value: 300 },
//     { label: "製品 C", value: 200 },
//     { label: "その他", value: 100 },
//   ]}
//   variant="pie"
//   size={280}
// />

// 使用例（ドーナツ・中央値指定）:
// <PieChart
//   data={[
//     { label: "完了", value: 72, color: "#10b981" },
//     { label: "進行中", value: 18, color: "#3b82f6" },
//     { label: "未着手", value: 10, color: "#e2e8f0" },
//   ]}
//   variant="donut"
//   innerValue="72%"
//   innerLabel="完了率"
//   size={240}
// />
