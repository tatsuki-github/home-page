/**
 * PricingCard — 料金プラン表示カード
 *
 * 設計原則（Refactoring UI）:
 * - 推奨プランは Primary カラー背景 + アクセントボーダー上端で強調
 * - 価格は大きく / 通貨記号・期間は小さく（視覚的階層）
 * - 機能一覧: チェックアイコン付きで読みやすく
 * - 非対応機能: 薄い色 + 取り消し線で一覧の整合性を保つ
 * - CTA ボタンは 1 カード 1 個（Primary Action の原則）
 */

import { ReactNode } from "react";

export interface PricingFeature {
  text: string;
  included: boolean;
  tooltip?: string;
}

export interface PricingPlan {
  name: string;
  description?: string;
  price: number | "custom" | "free";
  currency?: string; // 例: "¥", "$"
  period?: string;   // 例: "/月", "/年"
  features: PricingFeature[];
  cta?: string;      // ボタンラベル
  onSelect?: () => void;
  badge?: string;    // "人気", "おすすめ" など
  highlighted?: boolean;
}

interface PricingCardProps {
  plan: PricingPlan;
  className?: string;
}

export function PricingCard({ plan: p, className = "" }: PricingCardProps) {
  return (
    <div
      className={[
        "relative flex flex-col rounded-2xl overflow-hidden",
        p.highlighted
          ? "bg-blue-600 text-white shadow-2xl scale-[1.02] ring-1 ring-blue-500"
          : "bg-white text-slate-900 border border-slate-200 shadow-md",
        className,
      ].join(" ")}
    >
      {/* アクセントボーダー（推奨プランのみ） */}
      {p.highlighted && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-white/30 rounded-t-2xl" />
      )}

      {/* バッジ */}
      {p.badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span
            className={[
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold shadow-sm",
              p.highlighted
                ? "bg-white text-blue-700"
                : "bg-blue-600 text-white",
            ].join(" ")}
          >
            {p.badge}
          </span>
        </div>
      )}

      {/* ヘッダー */}
      <div className={`px-6 pt-8 pb-5 ${p.badge ? "pt-10" : ""}`}>
        <h3
          className={[
            "text-sm font-semibold uppercase tracking-wider",
            p.highlighted ? "text-blue-100" : "text-slate-500",
          ].join(" ")}
        >
          {p.name}
        </h3>

        {/* 価格 */}
        <div className="mt-3 flex items-baseline gap-1">
          {p.price === "free" ? (
            <span className="text-4xl font-bold">無料</span>
          ) : p.price === "custom" ? (
            <span className="text-3xl font-bold">お問合せ</span>
          ) : (
            <>
              {p.currency && (
                <span className={`text-xl font-semibold ${p.highlighted ? "text-blue-100" : "text-slate-500"}`}>
                  {p.currency}
                </span>
              )}
              <span className="text-5xl font-bold tabular-nums">
                {p.price.toLocaleString()}
              </span>
              {p.period && (
                <span className={`text-sm ${p.highlighted ? "text-blue-100" : "text-slate-400"}`}>
                  {p.period}
                </span>
              )}
            </>
          )}
        </div>

        {p.description && (
          <p className={`mt-2 text-sm leading-relaxed ${p.highlighted ? "text-blue-100" : "text-slate-500"}`}>
            {p.description}
          </p>
        )}
      </div>

      {/* 機能一覧 */}
      <ul
        className={[
          "flex-1 px-6 pb-6 space-y-3",
          p.highlighted ? "border-t border-blue-500" : "border-t border-slate-100",
          "pt-6",
        ].join(" ")}
        role="list"
        aria-label={`${p.name}プランの機能一覧`}
      >
        {p.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3">
            <span
              className={[
                "mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full",
                feature.included
                  ? p.highlighted
                    ? "bg-white/20 text-white"
                    : "bg-blue-100 text-blue-600"
                  : p.highlighted
                  ? "bg-blue-700/50 text-blue-300"
                  : "bg-slate-100 text-slate-400",
              ].join(" ")}
              aria-hidden="true"
            >
              {feature.included ? (
                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3l6 6M9 3l-6 6" strokeLinecap="round" />
                </svg>
              )}
            </span>
            <span
              className={[
                "text-sm leading-snug",
                !feature.included
                  ? p.highlighted
                    ? "text-blue-300 line-through"
                    : "text-slate-400 line-through"
                  : "",
              ].join(" ")}
            >
              {feature.text}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA ボタン */}
      {(p.cta || p.onSelect) && (
        <div className="px-6 pb-6">
          <button
            type="button"
            onClick={p.onSelect}
            className={[
              "w-full rounded-xl py-3 text-sm font-semibold",
              "transition-all duration-150",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              p.highlighted
                ? "bg-white text-blue-700 hover:bg-blue-50 focus-visible:ring-white"
                : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 focus-visible:ring-blue-500",
            ].join(" ")}
          >
            {p.cta ?? "このプランを選択"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── 料金プラン一覧レイアウト ─────────────────────────────────────

interface PricingGridProps {
  plans: PricingPlan[];
  columns?: 2 | 3 | 4;
}

export function PricingGrid({ plans, columns = 3 }: PricingGridProps) {
  const colClass = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" }[columns];
  return (
    <div className={`grid grid-cols-1 ${colClass} gap-6 items-start`}>
      {plans.map((plan) => (
        <PricingCard key={plan.name} plan={plan} />
      ))}
    </div>
  );
}

// 使用例:
// const plans: PricingPlan[] = [
//   {
//     name: "Free", price: "free", currency: "¥",
//     features: [
//       { text: "3プロジェクトまで", included: true },
//       { text: "APIアクセス", included: false },
//     ],
//     cta: "無料で始める",
//   },
//   {
//     name: "Pro", price: 2980, currency: "¥", period: "/月",
//     badge: "人気", highlighted: true,
//     features: [
//       { text: "無制限プロジェクト", included: true },
//       { text: "APIアクセス", included: true },
//     ],
//     cta: "Proを始める",
//     onSelect: () => router.push("/checkout/pro"),
//   },
// ];
// <PricingGrid plans={plans} />
