/**
 * Stat — 統計表示カード（ダッシュボード向け）
 *
 * 設計原則（Refactoring UI）:
 * - 値（Primary）> ラベル（Secondary）の視覚的階層
 * - 数値は tabular-nums
 *
 * UX（Von Restorff）: アクセントボーダーで 1 カードのみ強調する場合は accentColor で差別化
 */

import { ReactNode } from "react";

type DiffDirection = "up" | "down" | "neutral";

interface StatProps {
  label: string;
  value: ReactNode;
  /** 変化率 (e.g. "+12.5%") */
  diff?: string;
  diffDirection?: DiffDirection;
  icon?: ReactNode;
  /** アクセントボーダーカラー（Tailwind クラス）*/
  accentColor?: string;
  description?: string;
  className?: string;
}

interface StatGroupProps {
  stats: StatProps[];
  columns?: 2 | 3 | 4;
  className?: string;
}

const diffConfig: Record<DiffDirection, { color: string; icon: ReactNode }> = {
  up: {
    color: "text-green-600",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    ),
  },
  down: {
    color: "text-red-600",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    ),
  },
  neutral: {
    color: "text-slate-500",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
      </svg>
    ),
  },
};

export function Stat({
  label,
  value,
  diff,
  diffDirection = "neutral",
  icon,
  accentColor = "border-blue-500",
  description,
  className = "",
}: StatProps) {
  const dc = diffConfig[diffDirection];

  return (
    <div
      className={[
        "relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm",
        `border-t-4 ${accentColor}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {/* ラベル（Tertiary — 薄く小さく）*/}
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            {label}
          </p>
          {/* 値（Primary — 大きく太く）*/}
          <p className="text-3xl font-bold tabular-nums text-slate-900 leading-tight">
            {value}
          </p>

          {/* 変化率 */}
          {diff && (
            <div className={`mt-2 flex items-center gap-1 text-sm font-medium ${dc.color}`}>
              {dc.icon}
              <span>{diff}</span>
              {description && (
                <span className="ml-1 font-normal text-slate-500">{description}</span>
              )}
            </div>
          )}

          {!diff && description && (
            <p className="mt-1.5 text-xs text-slate-500">{description}</p>
          )}
        </div>

        {/* アイコン */}
        {icon && (
          <div className="flex-shrink-0 rounded-lg bg-slate-100 p-2.5 text-slate-400">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

const columnClasses: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export function StatGroup({ stats, columns = 4, className = "" }: StatGroupProps) {
  return (
    <div
      className={["grid gap-4", columnClasses[columns], className]
        .filter(Boolean)
        .join(" ")}
    >
      {stats.map((stat, i) => (
        <Stat key={i} {...stat} />
      ))}
    </div>
  );
}

// 使用例:
// <StatGroup
//   columns={4}
//   stats={[
//     {
//       label: "総ユーザー",
//       value: "12,345",
//       diff: "+5.4%",
//       diffDirection: "up",
//       description: "先月比",
//       accentColor: "border-blue-500",
//     },
//     {
//       label: "月間売上",
//       value: "¥1,234,567",
//       diff: "-2.1%",
//       diffDirection: "down",
//       description: "先月比",
//       accentColor: "border-red-400",
//     },
//     {
//       label: "コンバージョン率",
//       value: "3.24%",
//       diff: "±0%",
//       diffDirection: "neutral",
//       accentColor: "border-slate-300",
//     },
//   ]}
// />
