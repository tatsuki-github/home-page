/**
 * Stepper — マルチステップ進行状況インジケーター
 *
 * 設計原則（Refactoring UI §1 視覚的階層）:
 * - 完了: Primary カラー（塗りつぶし）
 * - 現在: Primary カラー（リング + パルスアニメーション）
 * - 未到達: Tertiary カラー（薄いグレー）
 * - ステップ番号 + ラベルで明確な進捗表示
 * - ARIA step パターン準拠
 */

import { ReactNode } from "react";

interface Step {
  label: string;
  description?: string;
  icon?: ReactNode;
}

interface StepperProps {
  steps: Step[];
  /** 現在のステップ（0-indexed） */
  currentStep: number;
  /** "horizontal" | "vertical" */
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function Stepper({
  steps,
  currentStep,
  orientation = "horizontal",
  className = "",
}: StepperProps) {
  if (orientation === "vertical") {
    return (
      <nav
        aria-label="進捗状況"
        className={["", className].filter(Boolean).join(" ")}
      >
        <ol className="space-y-0">
          {steps.map((step, index) => {
            const status =
              index < currentStep
                ? "completed"
                : index === currentStep
                  ? "current"
                  : "upcoming";
            const isLast = index === steps.length - 1;

            return (
              <li
                key={index}
                className="relative flex gap-4"
                aria-current={status === "current" ? "step" : undefined}
              >
              {/* 線 */}
              {!isLast && (
                <div
                  className={[
                    "absolute left-4 top-10 bottom-0 w-0.5",
                    status === "completed" ? "bg-blue-500" : "bg-slate-200",
                  ].join(" ")}
                  aria-hidden="true"
                />
              )}

              {/* ドット */}
              <div className="relative flex-shrink-0">
                <StepDot step={step} index={index} status={status} />
              </div>

              {/* コンテンツ */}
              <div className="flex-1 min-w-0 pb-8 last:pb-0">
                <p
                  className={[
                    "text-sm font-medium",
                    status === "current"
                      ? "text-blue-600"
                      : status === "completed"
                        ? "text-slate-900"
                        : "text-slate-400",
                  ].join(" ")}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
        </ol>
      </nav>
    );
  }

  // horizontal
  return (
    <nav
      aria-label="進捗状況"
      className={["w-full", className].filter(Boolean).join(" ")}
    >
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const status =
            index < currentStep
              ? "completed"
              : index === currentStep
                ? "current"
                : "upcoming";
          const isLast = index === steps.length - 1;

          return (
            <li
              key={index}
              className={["flex items-center", isLast ? "" : "flex-1"].join(" ")}
              aria-current={status === "current" ? "step" : undefined}
            >
              <div className="flex flex-col items-center gap-2">
                <StepDot step={step} index={index} status={status} />
                <div className="text-center">
                  <p
                    className={[
                      "text-xs font-medium whitespace-nowrap",
                      status === "current"
                        ? "text-blue-600"
                        : status === "completed"
                          ? "text-slate-900"
                          : "text-slate-400",
                    ].join(" ")}
                  >
                    {step.label}
                  </p>
                </div>
              </div>

              {/* 接続線 */}
              {!isLast && (
                <div
                  className={[
                    "flex-1 h-0.5 mx-3",
                    status === "completed" ? "bg-blue-500" : "bg-slate-200",
                  ].join(" ")}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StepDot({
  step,
  index,
  status,
}: {
  step: Step;
  index: number;
  status: "completed" | "current" | "upcoming";
}) {
  if (status === "completed") {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
        {step.icon ?? (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    );
  }

  if (status === "current") {
    return (
      <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-600 bg-white">
        <span className="text-xs font-semibold text-blue-600">
          {step.icon ?? index + 1}
        </span>
        <span className="absolute -inset-1 rounded-full border-2 border-blue-200 animate-pulse" aria-hidden="true" />
      </div>
    );
  }

  // upcoming
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-300 bg-white">
      <span className="text-xs font-semibold text-slate-400">
        {step.icon ?? index + 1}
      </span>
    </div>
  );
}

// 使用例:
// <Stepper
//   currentStep={1}
//   steps={[
//     { label: "アカウント作成" },
//     { label: "プロフィール設定" },
//     { label: "プラン選択" },
//     { label: "完了" },
//   ]}
// />
//
// <Stepper
//   currentStep={2}
//   orientation="vertical"
//   steps={[
//     { label: "注文受付", description: "注文を受け付けました" },
//     { label: "決済完了", description: "お支払いが確認されました" },
//     { label: "発送準備中", description: "商品を準備しています" },
//     { label: "配送完了" },
//   ]}
// />
