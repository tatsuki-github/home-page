/**
 * LineChart — 折れ線グラフ（SVG ベース・外部ライブラリ不要）
 *
 * 設計原則（Refactoring UI）:
 * - データ線（Primary）> グリッド（Tertiary）の視覚的階層
 * - 数値は tabular-nums で整列
 *
 * UX（Von Restorff + Doherty）:
 * - 複数系列は色で識別（アクセシブルパレット）
 * - ホバー < 100ms のツールチップ応答
 * - 曲線スプラインで滑らかなトレンドを視覚化
 */

import { useState, useId } from "react";

// ================================================================
// Types
// ================================================================

interface DataPoint {
  x: string | number;
  y: number;
}

interface ChartSeries {
  name: string;
  data: DataPoint[];
  color?: string;
}

interface LineChartProps {
  series: ChartSeries[];
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  yTickCount?: number;
  showGrid?: boolean;
  showDots?: boolean;
  curved?: boolean;
  className?: string;
}

type TooltipState =
  | { visible: false }
  | {
      visible: true;
      xIndex: number;
      label: string | number;
      values: { name: string; value: number; color: string }[];
    };

// ================================================================
// Constants
// ================================================================

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];
const PAD = { top: 16, right: 16, bottom: 40, left: 52 };

// ================================================================
// Helpers
// ================================================================

function getNiceTicks(min: number, max: number, count: number): number[] {
  if (max === min) return Array.from({ length: count }, () => min);
  const step = (max - min) / (count - 1);
  return Array.from({ length: count }, (_, i) => min + step * i);
}

function buildLinePath(pts: { px: number; py: number }[], curved: boolean): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0].px},${pts[0].py}`;
  if (!curved) {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.px.toFixed(2)},${p.py.toFixed(2)}`).join(" ");
  }
  let d = `M${pts[0].px.toFixed(2)},${pts[0].py.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const cp1x = pts[i - 1].px + (pts[i].px - pts[i - 1].px) / 3;
    const cp2x = pts[i].px - (pts[i].px - pts[i - 1].px) / 3;
    d += ` C${cp1x.toFixed(2)},${pts[i - 1].py.toFixed(2)} ${cp2x.toFixed(2)},${pts[i].py.toFixed(2)} ${pts[i].px.toFixed(2)},${pts[i].py.toFixed(2)}`;
  }
  return d;
}

function formatTick(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return v % 1 === 0 ? v.toFixed(0) : v.toFixed(1);
}

// ================================================================
// Component
// ================================================================

export function LineChart({
  series,
  width = 600,
  height = 300,
  xLabel,
  yLabel,
  yTickCount = 5,
  showGrid = true,
  showDots = true,
  curved = false,
  className = "",
}: LineChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false });
  const uid = useId();

  const iw = width - PAD.left - PAD.right;
  const ih = height - PAD.top - PAD.bottom;

  const allY = series.flatMap((s) => s.data.map((p) => p.y));
  const xLabels = series[0]?.data.map((p) => p.x) ?? [];
  const n = xLabels.length;

  if (n === 0 || allY.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-200 text-slate-400 text-sm"
        style={{ width, height }}
      >
        データなし
      </div>
    );
  }

  const yMin = allY.length > 0 ? Math.min(0, ...allY) : 0;
  const yMax = Math.max(...allY) * 1.1 || 1;
  const yTicks = getNiceTicks(yMin, yMax, yTickCount);

  const sx = (i: number): number => (n > 1 ? (i / (n - 1)) * iw : iw / 2);
  const sy = (v: number): number => ih - ((v - yMin) / (yMax - yMin || 1)) * ih;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left - PAD.left;
    const idx = Math.max(0, Math.min(n - 1, Math.round((mx / iw) * (n - 1))));
    setTooltip({
      visible: true,
      xIndex: idx,
      label: xLabels[idx],
      values: series.map((s, si) => ({
        name: s.name,
        value: s.data[idx]?.y ?? 0,
        color: s.color ?? COLORS[si % COLORS.length],
      })),
    });
  };

  return (
    <div
      className={["relative inline-block", className].filter(Boolean).join(" ")}
      style={{ width }}
    >
      <svg
        role="img"
        aria-label={`折れ線グラフ: ${series.map((s) => s.name).join("、")}`}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip({ visible: false })}
        style={{ overflow: "visible" }}
      >
        <defs>
          <clipPath id={`${uid}-clip`}>
            <rect width={iw} height={ih} />
          </clipPath>
        </defs>

        <g transform={`translate(${PAD.left},${PAD.top})`}>
          {/* Grid lines */}
          {showGrid &&
            yTicks.map((t, i) => (
              <line
                key={i}
                x1={0}
                y1={sy(t)}
                x2={iw}
                y2={sy(t)}
                stroke="#e2e8f0"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            ))}

          {/* Axes */}
          <line x1={0} y1={ih} x2={iw} y2={ih} stroke="#cbd5e1" strokeWidth={1} />
          <line x1={0} y1={0} x2={0} y2={ih} stroke="#cbd5e1" strokeWidth={1} />

          {/* Y-axis ticks */}
          {yTicks.map((t, i) => (
            <g key={i}>
              <line x1={-4} y1={sy(t)} x2={0} y2={sy(t)} stroke="#cbd5e1" />
              <text
                x={-8}
                y={sy(t)}
                textAnchor="end"
                dominantBaseline="middle"
                fill="#64748b"
                fontSize={11}
              >
                {formatTick(t)}
              </text>
            </g>
          ))}

          {/* X-axis ticks */}
          {xLabels.map((lbl, i) => {
            if (n > 10 && i % Math.ceil(n / 8) !== 0 && i !== n - 1) return null;
            return (
              <g key={i}>
                <line x1={sx(i)} y1={ih} x2={sx(i)} y2={ih + 4} stroke="#cbd5e1" />
                <text x={sx(i)} y={ih + 16} textAnchor="middle" fill="#64748b" fontSize={11}>
                  {String(lbl)}
                </text>
              </g>
            );
          })}

          {/* Series */}
          <g clipPath={`url(#${uid}-clip)`}>
            {series.map((s, si) => {
              const color = s.color ?? COLORS[si % COLORS.length];
              const pts = s.data.map((p, i) => ({ px: sx(i), py: sy(p.y) }));
              return (
                <g key={si}>
                  <path
                    d={buildLinePath(pts, curved)}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {showDots &&
                    pts.map((pt, pi) => (
                      <circle
                        key={pi}
                        cx={pt.px}
                        cy={pt.py}
                        r={3.5}
                        fill="white"
                        stroke={color}
                        strokeWidth={2}
                      />
                    ))}
                </g>
              );
            })}
          </g>

          {/* Hover crosshair */}
          {tooltip.visible && (
            <line
              x1={sx(tooltip.xIndex)}
              y1={0}
              x2={sx(tooltip.xIndex)}
              y2={ih}
              stroke="#94a3b8"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          )}

          {/* Axis labels */}
          {yLabel && (
            <text
              transform={`rotate(-90) translate(${-ih / 2},${-40})`}
              textAnchor="middle"
              fill="#475569"
              fontSize={12}
            >
              {yLabel}
            </text>
          )}
          {xLabel && (
            <text x={iw / 2} y={ih + 34} textAnchor="middle" fill="#475569" fontSize={12}>
              {xLabel}
            </text>
          )}
        </g>
      </svg>

      {/* Tooltip */}
      {tooltip.visible && (
        <div
          role="tooltip"
          aria-live="polite"
          className="pointer-events-none absolute z-10 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg text-sm"
          style={{
            left: Math.min(PAD.left + sx(tooltip.xIndex) + 10, width - 140),
            top: PAD.top + 4,
          }}
        >
          <p className="mb-1 text-xs font-semibold text-slate-700">{String(tooltip.label)}</p>
          {tooltip.values.map((v, i) => (
            <div key={i} className="flex items-center gap-1.5 text-slate-600">
              <span
                className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
                style={{ background: v.color }}
              />
              <span className="text-xs">
                {v.name}:{" "}
                <strong className="tabular-nums">{v.value.toLocaleString()}</strong>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      {series.length > 1 && (
        <div className="mt-3 flex flex-wrap justify-center gap-4">
          {series.map((s, si) => (
            <div key={si} className="flex items-center gap-1.5 text-xs text-slate-500">
              <span
                className="inline-block rounded-full"
                style={{
                  width: 20,
                  height: 3,
                  background: s.color ?? COLORS[si % COLORS.length],
                }}
              />
              {s.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 使用例（単一系列）:
// <LineChart
//   series={[
//     {
//       name: "売上",
//       data: [
//         { x: "1月", y: 120 }, { x: "2月", y: 145 }, { x: "3月", y: 98 },
//         { x: "4月", y: 162 }, { x: "5月", y: 180 }, { x: "6月", y: 155 },
//       ],
//     },
//   ]}
//   width={600}
//   height={300}
//   xLabel="月"
//   yLabel="万円"
//   showGrid
//   showDots
// />

// 使用例（複数系列・曲線）:
// <LineChart
//   series={[
//     { name: "売上", data: [{ x: "Q1", y: 300 }, { x: "Q2", y: 420 }, { x: "Q3", y: 380 }] },
//     { name: "費用", data: [{ x: "Q1", y: 200 }, { x: "Q2", y: 250 }, { x: "Q3", y: 230 }] },
//   ]}
//   curved
//   height={280}
// />
