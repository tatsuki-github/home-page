/**
 * SparklineChart — スパークライン（ミニチャート）
 *
 * ダッシュボードカードや表セル内でコンパクトにトレンドを伝える。
 * Line / Area / Bar の 3 バリアントを提供。
 * 軸・ラベルを省略し、最小限の要素でトレンドのみを表現。
 *
 * 設計原則（Refactoring UI）:
 * - 最小限の要素で最大限の情報を伝える
 * - 終端値ドットで最新状態を強調
 *
 * UX（Von Restorff）:
 * - 正/負のトレンドを色で即座に識別
 * - Stat コンポーネントと組み合わせてダッシュボードカードに使用
 */

import { useId } from "react";

// ================================================================
// Types
// ================================================================

type SparkVariant = "line" | "area" | "bar";
type SparkTrend = "up" | "down" | "neutral";

interface SparklineChartProps {
  data: number[];
  variant?: SparkVariant;
  width?: number;
  height?: number;
  /** 正トレンドの色 (default: "#10b981") */
  positiveColor?: string;
  /** 負トレンドの色 (default: "#ef4444") */
  negativeColor?: string;
  /** 中立の色 (default: "#94a3b8") */
  neutralColor?: string;
  /** トレンドを自動判定せず強制指定する場合 */
  trend?: SparkTrend;
  /** 終端値ドットを表示 (default: true) */
  showEndDot?: boolean;
  /** 最小値を 0 に固定 (default: false) */
  zeroBaseline?: boolean;
  /** line/area バリアントでベジェ曲線を使用 (default: true) */
  curved?: boolean;
  /** アクセシブルなラベル（指定時は aria-hidden を解除） */
  ariaLabel?: string;
  className?: string;
}

// ================================================================
// Helpers
// ================================================================

function detectTrend(data: number[]): SparkTrend {
  if (data.length < 2) return "neutral";
  const first = data[0];
  const last = data[data.length - 1];
  if (last > first * 1.001) return "up";
  if (last < first * 0.999) return "down";
  return "neutral";
}

function buildSparkLinePath(
  pts: { px: number; py: number }[],
  curved = true
): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0].px},${pts[0].py}`;
  if (!curved) {
    return pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.px.toFixed(2)},${p.py.toFixed(2)}`)
      .join(" ");
  }
  let d = `M${pts[0].px.toFixed(2)},${pts[0].py.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const cp1x = pts[i - 1].px + (pts[i].px - pts[i - 1].px) / 3;
    const cp2x = pts[i].px - (pts[i].px - pts[i - 1].px) / 3;
    d += ` C${cp1x.toFixed(2)},${pts[i - 1].py.toFixed(2)} ${cp2x.toFixed(2)},${pts[i].py.toFixed(2)} ${pts[i].px.toFixed(2)},${pts[i].py.toFixed(2)}`;
  }
  return d;
}

// ================================================================
// Line / Area Sparkline
// ================================================================

function LineSpark({
  data,
  width,
  height,
  color,
  variant,
  showEndDot,
  curved,
  uid,
}: {
  data: number[];
  width: number;
  height: number;
  color: string;
  variant: "line" | "area";
  showEndDot: boolean;
  curved: boolean;
  uid: string;
}) {
  const n = data.length;
  const pad = 2;
  const iw = width - pad * 2;
  const ih = height - pad * 2;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const sx = (i: number): number => pad + (n > 1 ? (i / (n - 1)) * iw : iw / 2);
  const sy = (v: number): number => pad + ih - ((v - min) / range) * ih;

  const pts = data.map((v, i) => ({ px: sx(i), py: sy(v) }));
  const linePath = buildSparkLinePath(pts, curved);
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      style={{ overflow: "visible" }}
    >
      {variant === "area" && (
        <defs>
          <linearGradient id={`${uid}-sg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.03} />
          </linearGradient>
        </defs>
      )}

      {/* Area fill */}
      {variant === "area" && pts.length > 0 && (
        <path
          d={`${linePath} L${last.px.toFixed(2)},${(pad + ih).toFixed(2)} L${pts[0].px.toFixed(2)},${(pad + ih).toFixed(2)} Z`}
          fill={`url(#${uid}-sg)`}
          stroke="none"
        />
      )}

      {/* Line */}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* End dot */}
      {showEndDot && last && (
        <circle cx={last.px} cy={last.py} r={2.5} fill={color} stroke="white" strokeWidth={1.5} />
      )}
    </svg>
  );
}

// ================================================================
// Bar Sparkline
// ================================================================

function BarSpark({
  data,
  width,
  height,
  color,
}: {
  data: number[];
  width: number;
  height: number;
  color: string;
}) {
  const n = data.length;
  const padY = 2;
  const ih = height - padY;
  const barGap = 1;
  const totalGap = barGap * (n - 1);
  const barWidth = (width - totalGap) / n;

  // 負値は 0 として扱い、常にゼロベースラインから描画する（スパークバーの性質上）
  const max = Math.max(...data, 0) || 1;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
    >
      {data.map((v, i) => {
        const bh = Math.max((v / max) * ih, 1);
        const bx = i * (barWidth + barGap);
        const by = height - bh;
        const isLast = i === n - 1;
        return (
          <rect
            key={i}
            x={bx}
            y={by}
            width={barWidth}
            height={bh}
            fill={color}
            rx={1}
            fillOpacity={isLast ? 1 : 0.55}
          />
        );
      })}
    </svg>
  );
}

// ================================================================
// SparklineChart (Public)
// ================================================================

export function SparklineChart({
  data,
  variant = "line",
  width = 80,
  height = 32,
  positiveColor = "#10b981",
  negativeColor = "#ef4444",
  neutralColor = "#94a3b8",
  trend,
  showEndDot = true,
  zeroBaseline = false,
  curved = true,
  ariaLabel,
  className = "",
}: SparklineChartProps) {
  const uid = useId();

  if (data.length === 0) {
    return (
      <div
        className="inline-flex items-center justify-center text-slate-300"
        style={{ width, height }}
        aria-hidden="true"
      >
        –
      </div>
    );
  }

  const effectiveTrend = trend ?? detectTrend(data);
  const color =
    effectiveTrend === "up"
      ? positiveColor
      : effectiveTrend === "down"
      ? negativeColor
      : neutralColor;

  // Apply zero baseline: prepend min adjustment
  const chartData = zeroBaseline ? data.map((v) => Math.max(0, v)) : data;

  return (
    <div
      className={["inline-block", className].filter(Boolean).join(" ")}
      style={{ width, height }}
      {...(ariaLabel ? { role: "img", "aria-label": ariaLabel } : { "aria-hidden": "true" })}
    >
      {variant === "bar" ? (
        <BarSpark data={chartData} width={width} height={height} color={color} />
      ) : (
        <LineSpark
          data={chartData}
          width={width}
          height={height}
          color={color}
          variant={variant}
          showEndDot={showEndDot}
          curved={curved}
          uid={uid}
        />
      )}
    </div>
  );
}

// ================================================================
// SparklineGroup — 複数スパークラインの一覧表示
// ================================================================

interface SparklineItem {
  label: string;
  value: string | number;
  data: number[];
  trend?: SparkTrend;
  unit?: string;
}

interface SparklineGroupProps {
  items: SparklineItem[];
  variant?: SparkVariant;
  sparkWidth?: number;
  sparkHeight?: number;
  className?: string;
}

export function SparklineGroup({
  items,
  variant = "line",
  sparkWidth = 80,
  sparkHeight = 32,
  className = "",
}: SparklineGroupProps) {
  return (
    <div className={["divide-y divide-slate-100", className].filter(Boolean).join(" ")}>
      {items.map((item) => {
        const trend = item.trend ?? detectTrend(item.data);
        const trendColor =
          trend === "up"
            ? "text-emerald-600"
            : trend === "down"
            ? "text-red-500"
            : "text-slate-400";
        const trendIcon =
          trend === "up" ? "↑" : trend === "down" ? "↓" : "→";

        const displayValue =
          typeof item.value === "number" ? item.value.toLocaleString() : item.value;
        const trendLabel =
          trend === "up" ? "上昇" : trend === "down" ? "下降" : "横ばい";
        const sparkAriaLabel = `${item.label}: ${displayValue}${item.unit ?? ""} (${trendLabel})`;

        return (
          <div key={item.label} className="flex items-center justify-between gap-3 py-2.5 px-1">
            <span className="min-w-0 truncate text-sm text-slate-600">{item.label}</span>
            <div className="flex items-center gap-3 flex-shrink-0">
              <SparklineChart
                data={item.data}
                variant={variant}
                width={sparkWidth}
                height={sparkHeight}
                trend={item.trend}
                ariaLabel={sparkAriaLabel}
              />
              <span className="tabular-nums text-sm font-semibold text-slate-900 w-16 text-right">
                {typeof item.value === "number"
                  ? item.value.toLocaleString()
                  : item.value}
                {item.unit && (
                  <span className="ml-0.5 text-xs font-normal text-slate-400">
                    {item.unit}
                  </span>
                )}
              </span>
              <span className={`text-xs font-medium w-4 ${trendColor}`} aria-hidden="true">
                {trendIcon}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 使用例（単体 Line）:
// <SparklineChart data={[3, 7, 5, 9, 6, 8, 11, 10]} />

// 使用例（Area バリアント）:
// <SparklineChart data={[3, 7, 5, 9, 6, 8, 11]} variant="area" width={100} height={36} />

// 使用例（Bar バリアント）:
// <SparklineChart data={[3, 7, 5, 9, 6, 8, 11]} variant="bar" width={80} height={32} />

// 使用例（Stat カード内への組み込み）:
// <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
//   <div>
//     <p className="text-xs text-slate-400 uppercase tracking-wider">週次訪問者</p>
//     <p className="text-3xl font-bold tabular-nums text-slate-900">8,421</p>
//     <p className="text-sm text-emerald-600">+12.3% 先週比</p>
//   </div>
//   <SparklineChart data={[4200, 5100, 4800, 6200, 7100, 6800, 8421]} variant="area" width={96} height={40} />
// </div>

// 使用例（SparklineGroup — 複数指標一覧）:
// <SparklineGroup
//   items={[
//     { label: "売上", value: "¥1,234k", data: [80, 95, 88, 102, 115, 110, 123], unit: "" },
//     { label: "注文数", value: 342, data: [200, 215, 198, 242, 260, 255, 342] },
//     { label: "返品率", value: "2.1%", data: [3.5, 3.0, 2.8, 2.5, 2.3, 2.2, 2.1], trend: "down" },
//   ]}
//   variant="area"
// />
