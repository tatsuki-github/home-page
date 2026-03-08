/**
 * BarChart — 棒グラフ（垂直 / 水平、単独 / グループ対応）
 *
 * 設計原則（Refactoring UI）:
 * - バー間の余白（≥ 20%）でカテゴリを視覚的に分離
 * - バー上部/右端に値ラベルを簡潔に表示（showValues=true 時）
 *
 * UX（Miller's Law）:
 * - グループバーは最大 6 系列（7±2 法則）を推奨
 * - ホバーでツールチップ表示（< 100ms）
 */

import { useState } from "react";

// ================================================================
// Types
// ================================================================

interface BarDataItem {
  label: string;
  values: number[];
}

type BarOrientation = "vertical" | "horizontal";

interface BarChartProps {
  data: BarDataItem[];
  categories: string[];
  colors?: string[];
  orientation?: BarOrientation;
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  showValues?: boolean;
  showGrid?: boolean;
  className?: string;
}

type TooltipState =
  | { visible: false }
  | {
      visible: true;
      svgX: number;
      svgY: number;
      label: string;
      values: { cat: string; value: number; color: string }[];
    };

// ================================================================
// Constants
// ================================================================

const DEFAULT_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];
const PAD_V = { top: 20, right: 20, bottom: 50, left: 52 };
const PAD_H = { top: 20, right: 64, bottom: 36, left: 80 };

// ================================================================
// Helpers
// ================================================================

function getAxisTicks(max: number, count: number): number[] {
  if (max === 0) return Array.from({ length: count }, (_, i) => i);
  const step = max / (count - 1);
  return Array.from({ length: count }, (_, i) => step * i);
}

function formatTick(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return v.toFixed(0);
}

// ================================================================
// VerticalBarChart
// ================================================================

function VerticalBarChart({
  data,
  categories,
  colors,
  width,
  height,
  xLabel,
  yLabel,
  showValues,
  showGrid,
  setTooltip,
}: {
  data: BarDataItem[];
  categories: string[];
  colors: string[];
  width: number;
  height: number;
  xLabel?: string;
  yLabel?: string;
  showValues: boolean;
  showGrid: boolean;
  setTooltip: React.Dispatch<React.SetStateAction<TooltipState>>;
}) {
  const pad = PAD_V;
  const iw = width - pad.left - pad.right;
  const ih = height - pad.top - pad.bottom;
  const n = data.length;
  const numCats = categories.length;

  const allValues = data.flatMap((d) => d.values);
  const maxVal = Math.max(...allValues, 0) * 1.1 || 1;
  const ticks = getAxisTicks(maxVal, 5);

  const groupWidth = iw / n;
  const groupBarArea = groupWidth * 0.8;
  const barWidth = groupBarArea / numCats;
  const groupOffset = (groupWidth - groupBarArea) / 2;

  const sy = (v: number): number => ih - (v / maxVal) * ih;
  const barH = (v: number): number => Math.max((v / maxVal) * ih, 1);

  const handleMouseEnter = (
    e: React.MouseEvent<SVGGElement>,
    item: BarDataItem
  ): void => {
    const rect = (e.currentTarget.closest("svg") as SVGSVGElement).getBoundingClientRect();
    setTooltip({
      visible: true,
      svgX: e.clientX - rect.left,
      svgY: e.clientY - rect.top,
      label: item.label,
      values: item.values.map((v, ci) => ({
        cat: categories[ci] ?? `系列${ci + 1}`,
        value: v,
        color: colors[ci % colors.length],
      })),
    });
  };

  return (
    <g transform={`translate(${pad.left},${pad.top})`}>
      {/* Grid */}
      {showGrid &&
        ticks.map((t, i) => (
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

      {/* Y ticks */}
      {ticks.map((t, i) => (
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

      {/* Bars + X labels */}
      {data.map((item, gi) => {
        const groupX = gi * groupWidth + groupOffset;
        return (
          <g
            key={gi}
            onMouseEnter={(e) => handleMouseEnter(e, item)}
            onMouseLeave={() => setTooltip({ visible: false })}
          >
            <text
              x={groupX + groupBarArea / 2}
              y={ih + 16}
              textAnchor="middle"
              fill="#64748b"
              fontSize={11}
            >
              {item.label}
            </text>
            {item.values.map((v, ci) => {
              const bx = groupX + ci * barWidth;
              const color = colors[ci % colors.length];
              return (
                <g key={ci}>
                  <rect
                    x={bx}
                    y={sy(v)}
                    width={barWidth - 1}
                    height={barH(v)}
                    fill={color}
                    rx={2}
                    style={{ transition: "opacity 0.1s" }}
                    className="hover:opacity-80"
                  />
                  {showValues && v > 0 && (
                    <text
                      x={bx + (barWidth - 1) / 2}
                      y={sy(v) - 4}
                      textAnchor="middle"
                      fill={color}
                      fontSize={10}
                      fontWeight={600}
                      className="tabular-nums"
                    >
                      {v.toLocaleString()}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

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
        <text x={iw / 2} y={ih + 40} textAnchor="middle" fill="#475569" fontSize={12}>
          {xLabel}
        </text>
      )}
    </g>
  );
}

// ================================================================
// HorizontalBarChart
// ================================================================

function HorizontalBarChart({
  data,
  categories,
  colors,
  width,
  height,
  xLabel,
  yLabel,
  showValues,
  showGrid,
  setTooltip,
}: {
  data: BarDataItem[];
  categories: string[];
  colors: string[];
  width: number;
  height: number;
  xLabel?: string;
  yLabel?: string;
  showValues: boolean;
  showGrid: boolean;
  setTooltip: React.Dispatch<React.SetStateAction<TooltipState>>;
}) {
  const pad = PAD_H;
  const iw = width - pad.left - pad.right;
  const ih = height - pad.top - pad.bottom;
  const n = data.length;
  const numCats = categories.length;

  const allValues = data.flatMap((d) => d.values);
  const maxVal = Math.max(...allValues, 0) * 1.1 || 1;
  const ticks = getAxisTicks(maxVal, 5);

  const rowH = ih / n;
  const rowBarArea = rowH * 0.8;
  const barH = rowBarArea / numCats;
  const rowOffset = (rowH - rowBarArea) / 2;

  const bw = (v: number): number => Math.max((v / maxVal) * iw, 1);

  const handleMouseEnter = (
    e: React.MouseEvent<SVGGElement>,
    item: BarDataItem
  ): void => {
    const rect = (e.currentTarget.closest("svg") as SVGSVGElement).getBoundingClientRect();
    setTooltip({
      visible: true,
      svgX: e.clientX - rect.left,
      svgY: e.clientY - rect.top,
      label: item.label,
      values: item.values.map((v, ci) => ({
        cat: categories[ci] ?? `系列${ci + 1}`,
        value: v,
        color: colors[ci % colors.length],
      })),
    });
  };

  return (
    <g transform={`translate(${pad.left},${pad.top})`}>
      {/* Grid */}
      {showGrid &&
        ticks.map((t, i) => (
          <line
            key={i}
            x1={bw(t)}
            y1={0}
            x2={bw(t)}
            y2={ih}
            stroke="#e2e8f0"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        ))}

      {/* Axes */}
      <line x1={0} y1={0} x2={0} y2={ih} stroke="#cbd5e1" strokeWidth={1} />
      <line x1={0} y1={ih} x2={iw} y2={ih} stroke="#cbd5e1" strokeWidth={1} />

      {/* X ticks */}
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={bw(t)} y1={ih} x2={bw(t)} y2={ih + 4} stroke="#cbd5e1" />
          <text x={bw(t)} y={ih + 16} textAnchor="middle" fill="#64748b" fontSize={11}>
            {formatTick(t)}
          </text>
        </g>
      ))}

      {/* Bars + Y labels */}
      {data.map((item, gi) => {
        const groupY = gi * rowH + rowOffset;
        return (
          <g
            key={gi}
            onMouseEnter={(e) => handleMouseEnter(e, item)}
            onMouseLeave={() => setTooltip({ visible: false })}
          >
            <text
              x={-8}
              y={groupY + rowBarArea / 2}
              textAnchor="end"
              dominantBaseline="middle"
              fill="#64748b"
              fontSize={11}
            >
              {item.label}
            </text>
            {item.values.map((v, ci) => {
              const by = groupY + ci * barH;
              const color = colors[ci % colors.length];
              return (
                <g key={ci}>
                  <rect
                    x={0}
                    y={by}
                    width={bw(v)}
                    height={barH - 1}
                    fill={color}
                    rx={2}
                    style={{ transition: "opacity 0.1s" }}
                    className="hover:opacity-80"
                  />
                  {showValues && v > 0 && (
                    <text
                      x={bw(v) + 4}
                      y={by + (barH - 1) / 2}
                      dominantBaseline="middle"
                      fill={color}
                      fontSize={10}
                      fontWeight={600}
                      className="tabular-nums"
                    >
                      {v.toLocaleString()}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Axis labels */}
      {yLabel && (
        <text
          transform={`rotate(-90) translate(${-ih / 2},${-68})`}
          textAnchor="middle"
          fill="#475569"
          fontSize={12}
        >
          {yLabel}
        </text>
      )}
      {xLabel && (
        <text x={iw / 2} y={ih + 30} textAnchor="middle" fill="#475569" fontSize={12}>
          {xLabel}
        </text>
      )}
    </g>
  );
}

// ================================================================
// BarChart (Public)
// ================================================================

export function BarChart({
  data,
  categories,
  colors = DEFAULT_COLORS,
  orientation = "vertical",
  width = 600,
  height = 300,
  xLabel,
  yLabel,
  showValues = false,
  showGrid = true,
  className = "",
}: BarChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false });

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-200 text-slate-400 text-sm"
        style={{ width, height }}
      >
        データなし
      </div>
    );
  }

  const numCats = categories.length;
  const pad = orientation === "vertical" ? PAD_V : PAD_H;

  return (
    <div
      className={["relative inline-block", className].filter(Boolean).join(" ")}
      style={{ width }}
    >
      <svg
        role="img"
        aria-label={`棒グラフ: ${categories.join("、")}`}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        style={{ overflow: "visible" }}
      >
        {orientation === "vertical" ? (
          <VerticalBarChart
            data={data}
            categories={categories}
            colors={colors}
            width={width}
            height={height}
            xLabel={xLabel}
            yLabel={yLabel}
            showValues={showValues}
            showGrid={showGrid}
            setTooltip={setTooltip}
          />
        ) : (
          <HorizontalBarChart
            data={data}
            categories={categories}
            colors={colors}
            width={width}
            height={height}
            xLabel={xLabel}
            yLabel={yLabel}
            showValues={showValues}
            showGrid={showGrid}
            setTooltip={setTooltip}
          />
        )}
      </svg>

      {/* Tooltip */}
      {tooltip.visible && (
        <div
          role="tooltip"
          aria-live="polite"
          className="pointer-events-none absolute z-10 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg"
          style={{
            left: Math.min(tooltip.svgX + 8, width - 140),
            top: Math.max(tooltip.svgY - 56, pad.top),
          }}
        >
          <p className="mb-1 text-xs font-semibold text-slate-700">{tooltip.label}</p>
          {tooltip.values.map((v, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 flex-shrink-0 rounded-sm"
                style={{ background: v.color }}
              />
              <span className="text-xs text-slate-600">
                {v.cat}: <strong className="tabular-nums">{v.value.toLocaleString()}</strong>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      {numCats > 1 && (
        <div className="mt-3 flex flex-wrap justify-center gap-4">
          {categories.map((cat, i) => (
            <div key={i} className="flex items-center gap-1.5 text-xs text-slate-500">
              <span
                className="inline-block h-2 w-3 rounded-sm"
                style={{ background: colors[i % colors.length] }}
              />
              {cat}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 使用例（垂直・グループ棒グラフ）:
// <BarChart
//   data={[
//     { label: "Q1", values: [120, 80] },
//     { label: "Q2", values: [150, 95] },
//     { label: "Q3", values: [130, 100] },
//     { label: "Q4", values: [180, 110] },
//   ]}
//   categories={["売上", "費用"]}
//   showValues
//   height={300}
// />

// 使用例（水平・単一系列）:
// <BarChart
//   data={[
//     { label: "製品 A", values: [420] },
//     { label: "製品 B", values: [380] },
//     { label: "製品 C", values: [310] },
//     { label: "製品 D", values: [275] },
//   ]}
//   categories={["売上"]}
//   orientation="horizontal"
//   showValues
//   height={220}
// />
