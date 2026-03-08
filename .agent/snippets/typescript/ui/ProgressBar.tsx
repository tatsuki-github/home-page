/**
 * ProgressBar — プログレスバー / ステッパー
 *
 * 設計原則（Refactoring UI）:
 * - セマンティックカラーで状態を伝える（成功=Green, 警告=Yellow, エラー=Red）
 * - aria-valuenow / aria-valuemin / aria-valuemax でアクセシビリティ確保
 *
 * UX（Peak-End / Doherty）: 進捗の可視化で待ち時間を許容可能に。完了時は 100% + 成功色でポジティブな終了
 */

import { ReactNode } from "react";

// ================================================================
// ProgressBar
// ================================================================

type ProgressVariant = "blue" | "green" | "yellow" | "red" | "purple";
type ProgressSize = "xs" | "sm" | "md" | "lg";

interface ProgressBarProps {
  /** 0〜100 の値 */
  value: number;
  max?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  label?: string;
  showValue?: boolean;
  animated?: boolean;
  className?: string;
}

const variantClasses: Record<ProgressVariant, string> = {
  blue:   "bg-blue-500",
  green:  "bg-green-500",
  yellow: "bg-yellow-400",
  red:    "bg-red-500",
  purple: "bg-purple-500",
};

const trackClasses: Record<ProgressVariant, string> = {
  blue:   "bg-blue-100",
  green:  "bg-green-100",
  yellow: "bg-yellow-100",
  red:    "bg-red-100",
  purple: "bg-purple-100",
};

const sizeClasses: Record<ProgressSize, string> = {
  xs: "h-1 rounded-full",
  sm: "h-2 rounded-full",
  md: "h-3 rounded-full",
  lg: "h-4 rounded-full",
};

export function ProgressBar({
  value,
  max = 100,
  variant = "blue",
  size = "sm",
  label,
  showValue = false,
  animated = false,
  className = "",
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={["w-full", className].filter(Boolean).join(" ")}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between">
          {label && (
            <span className="text-sm font-medium text-slate-700">{label}</span>
          )}
          {showValue && (
            <span className="text-sm tabular-nums text-slate-500">
              {Math.round(percent)}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "進捗"}
        className={[sizeClasses[size], trackClasses[variant], "overflow-hidden w-full"].join(" ")}
      >
        <div
          className={[
            "h-full rounded-full transition-all duration-500 ease-out",
            variantClasses[variant],
            animated ? "motion-safe:animate-pulse motion-reduce:animate-none" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

// ================================================================
// Stepper — 多段フォームのステップ進捗
// ================================================================

interface Step {
  label: string;
  description?: string;
}

type StepStatus = "completed" | "current" | "upcoming";

interface StepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

function getStepStatus(index: number, current: number): StepStatus {
  if (index < current) return "completed";
  if (index === current) return "current";
  return "upcoming";
}

export function Stepper({ steps, currentStep, className = "" }: StepperProps) {
  return (
    <nav
      aria-label="進捗ステップ"
      className={["flex items-center", className].filter(Boolean).join(" ")}
    >
      {steps.map((step, i) => {
        const status = getStepStatus(i, currentStep);
        const isLast = i === steps.length - 1;

        return (
          <div key={i} className={["flex items-center", isLast ? "" : "flex-1"].join(" ")}>
            {/* ステップサークル */}
            <div className="flex flex-col items-center">
              <div
                aria-current={status === "current" ? "step" : undefined}
                className={[
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold flex-shrink-0",
                  "transition-colors duration-200",
                  status === "completed"
                    ? "bg-blue-600 text-white"
                    : status === "current"
                    ? "border-2 border-blue-600 bg-white text-blue-600"
                    : "border-2 border-slate-300 bg-white text-slate-400",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {status === "completed" ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span aria-hidden="true">{i + 1}</span>
                )}
              </div>
              {/* ラベル */}
              <div className="mt-2 text-center">
                <p
                  className={[
                    "text-xs font-medium whitespace-nowrap",
                    status === "current" ? "text-blue-600" : status === "completed" ? "text-slate-700" : "text-slate-400",
                  ].join(" ")}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs text-slate-400 mt-0.5 whitespace-nowrap hidden sm:block">
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {/* コネクター */}
            {!isLast && (
              <div
                className={[
                  "h-0.5 flex-1 mx-3 mt-[-1.5rem]",
                  i < currentStep ? "bg-blue-600" : "bg-slate-200",
                ].join(" ")}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}

// 使用例（ProgressBar）:
// <ProgressBar value={65} label="アップロード中" showValue variant="blue" animated />
// <ProgressBar value={100} variant="green" label="完了" showValue />

// 使用例（Stepper）:
// <Stepper
//   steps={[
//     { label: "基本情報" },
//     { label: "詳細設定" },
//     { label: "確認" },
//     { label: "完了" },
//   ]}
//   currentStep={2}
// />
