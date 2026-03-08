/**
 * Checkbox / RadioGroup — カスタムチェックボックスとラジオカード
 *
 * 設計原則（Refactoring UI §3-1 デフォルトの強化 + ui-design + ux-psychology）:
 * - ブランドカラーのカスタムスタイルでデフォルトを強化
 * - ラジオは選択可能カード形式（視認性・タップ領域が大幅向上）
 * - Fitts's Law: タッチターゲット全体を min 44px 確保（ラベルを含む領域全体）
 * - indeterminate: useRef で HTMLInputElement.indeterminate を直接設定
 * - focus-visible:ring-2 focus-visible:ring-offset-2 でキーボードナビゲーション統一
 * - prefers-reduced-motion: transition-colors duration-150 のみ（アニメーションなし）
 * - WCAG AA: aria-checked / role でアクセシビリティ確保
 *
 * スペーシング: ラベル〜コントロール gap-3（12px）、グループ内 gap-2/gap-3
 */

import {
  ChangeEvent,
  forwardRef,
  InputHTMLAttributes,
  ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";

// ================================================================
// Checkbox
// ================================================================

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  description?: string;
  /** チェックボックスの不確定状態（一部選択）。useRef で HTMLInputElement.indeterminate を設定 */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { label, description, indeterminate = false, id: propId, className = "", disabled, ...props },
    ref
  ) => {
    const generatedId = useId();
    const id = propId ?? generatedId;
    const descId = `${id}-desc`;

    // indeterminate は HTML 属性ではなく DOM プロパティのため ref で直接設定する
    const internalRef = useRef<HTMLInputElement>(null);
    const inputRef = (ref as { current: HTMLInputElement | null }) ?? internalRef;

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate, inputRef]);

    return (
      // Fitts's Law: ラベル全体をクリック可能にして 44px のタッチターゲットを確保
      <div className={["flex items-start gap-3", className].filter(Boolean).join(" ")}>
        <div className="flex h-5 items-center mt-0.5">
          <input
            ref={inputRef}
            id={id}
            type="checkbox"
            disabled={disabled}
            aria-describedby={description ? descId : undefined}
            className={[
              "h-4 w-4 rounded border-slate-300 text-blue-600",
              "transition-colors duration-150",
              // focus-visible ring を統一パターンで適用
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "checked:bg-blue-600 checked:border-blue-600",
            ].join(" ")}
            {...props}
          />
        </div>
        {(label || description) && (
          // Fitts's Law: ラベルクリックでチェックボックスが操作される（htmlFor で関連付け）
          <div className="leading-5 min-h-[44px] flex flex-col justify-center">
            {label && (
              <label
                htmlFor={id}
                className={[
                  "text-sm font-medium",
                  disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer text-slate-900",
                ].join(" ")}
              >
                {label}
              </label>
            )}
            {description && (
              <p id={descId} className="mt-0.5 text-xs text-slate-500">
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

// ================================================================
// RadioCard — 選択可能なカード形式ラジオボタン
// ================================================================

interface RadioOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps<T extends string> {
  name: string;
  options: RadioOption<T>[];
  value?: T;
  onChange?: (value: T) => void;
  label?: string;
  direction?: "horizontal" | "vertical";
  className?: string;
}

export function RadioGroup<T extends string>({
  name,
  options,
  value,
  onChange,
  label,
  direction = "vertical",
  className = "",
}: RadioGroupProps<T>) {
  const groupId = useId();

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onChange?.(e.target.value as T);
  }

  return (
    <fieldset className={className}>
      {label && (
        <legend className="mb-3 text-sm font-medium text-slate-700">{label}</legend>
      )}
      <div
        className={[
          direction === "horizontal"
            ? "flex flex-wrap gap-3"
            : "flex flex-col gap-2",
        ].join(" ")}
      >
        {options.map((opt) => {
          const optId = `${groupId}-${opt.value}`;
          const isSelected = value === opt.value;

          return (
            <label
              key={opt.value}
              htmlFor={optId}
              className={[
                // Fitts's Law: カード全体が 44px 以上のタッチターゲット
                "relative flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 min-h-[44px]",
                "transition-colors duration-150",
                // focus-visible ring を統一パターンで適用
                "focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-1",
                isSelected
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 bg-white hover:border-slate-300",
                opt.disabled ? "opacity-50 cursor-not-allowed" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <input
                id={optId}
                type="radio"
                name={name}
                value={opt.value}
                checked={isSelected}
                disabled={opt.disabled}
                onChange={handleChange}
                className="sr-only"
              />

              {opt.icon && (
                <span
                  className={["flex-shrink-0 text-xl", isSelected ? "text-blue-600" : "text-slate-400"].join(" ")}
                  aria-hidden="true"
                >
                  {opt.icon}
                </span>
              )}

              <div className="flex-1 min-w-0">
                <span
                  className={["block text-sm font-medium", isSelected ? "text-blue-900" : "text-slate-900"].join(" ")}
                >
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="block mt-0.5 text-xs text-slate-500">
                    {opt.description}
                  </span>
                )}
              </div>

              {/* 選択インジケーター */}
              <span
                className={[
                  "flex-shrink-0 h-4 w-4 rounded-full border-2 mt-0.5",
                  isSelected
                    ? "border-blue-500 bg-blue-500 ring-2 ring-white ring-offset-0"
                    : "border-slate-300 bg-white",
                ].join(" ")}
                aria-hidden="true"
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// 使用例（Checkbox）:
// <Checkbox label="利用規約に同意する" description="同意しないと続けられません" />
// <Checkbox label="全て選択" indeterminate={isPartiallySelected} checked={isAllSelected} onChange={handleToggleAll} />

// 使用例（RadioGroup）:
// type Plan = "starter" | "pro" | "enterprise";
// const [plan, setPlan] = useState<Plan>("starter");
//
// <RadioGroup
//   name="plan"
//   label="プランを選択"
//   value={plan}
//   onChange={setPlan}
//   direction="horizontal"
//   options={[
//     { value: "starter", label: "スターター", description: "¥0/月", icon: "🌱" },
//     { value: "pro",     label: "Pro",        description: "¥2,980/月", icon: "⚡" },
//     { value: "enterprise", label: "Enterprise", description: "要相談", icon: "🏢" },
//   ]}
// />
