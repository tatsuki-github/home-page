/**
 * DataList — キー・バリューペア表示リスト
 *
 * 設計原則（Refactoring UI §1 視覚的階層）:
 * - ラベル（Tertiary）→ 値（Primary）の階層
 *
 * UX（Miller's Law）: レイアウト（stacked/horizontal/striped）でチャンク化、数値は tabular-nums
 */

import { ReactNode } from "react";

interface DataItem {
  label: string;
  value: ReactNode;
}

interface DataListProps {
  items: DataItem[];
  /** "stacked" = 上下配置 / "horizontal" = 左右配置 / "striped" = ストライプテーブル */
  layout?: "stacked" | "horizontal" | "striped";
  className?: string;
}

export function DataList({
  items,
  layout = "horizontal",
  className = "",
}: DataListProps) {
  if (layout === "stacked") {
    return (
      <dl
        className={["grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3", className]
          .filter(Boolean)
          .join(" ")}
      >
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {item.label}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  if (layout === "striped") {
    return (
      <dl
        className={["divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden", className]
          .filter(Boolean)
          .join(" ")}
      >
        {items.map((item, i) => (
          <div
            key={item.label}
            className={[
              "flex items-center justify-between px-5 py-3",
              i % 2 === 0 ? "bg-white" : "bg-slate-50",
            ].join(" ")}
          >
            <dt className="text-sm text-slate-500">{item.label}</dt>
            <dd className="text-sm font-medium text-slate-900 tabular-nums">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  // horizontal
  return (
    <dl
      className={["divide-y divide-slate-200", className]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-start justify-between gap-4 py-3"
        >
          <dt className="text-sm text-slate-500 flex-shrink-0">{item.label}</dt>
          <dd className="text-sm font-medium text-slate-900 text-right tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// 使用例:
// <DataList
//   layout="striped"
//   items={[
//     { label: "ステータス", value: <Badge variant="success">稼働中</Badge> },
//     { label: "プラン", value: "Pro" },
//     { label: "メンバー数", value: "12" },
//     { label: "API コール", value: "1,234,567" },
//     { label: "請求額", value: "¥19,800" },
//   ]}
// />
//
// <DataList
//   layout="stacked"
//   items={[
//     { label: "総ユーザー", value: "2,345" },
//     { label: "月間収益", value: "¥1,234,000" },
//     { label: "コンバージョン率", value: "3.2%" },
//   ]}
// />
