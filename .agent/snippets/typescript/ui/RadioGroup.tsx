/**
 * RadioGroup — ラジオボタングループ
 *
 * 設計原則（Refactoring UI §2 フォーム入力）:
 * - ラベル配置はフィールド上（スキャンしやすい）
 * - セマンティックカラーで選択状態を強調
 * - 垂直配列でスキャン容易性を確保
 * - ARIA radiogroup パターン準拠
 *
 * スペーシング: space-y-1/2（4px/8px）、legend mb-2（8px）、max-width 65ch 考慮
 */

import { useId } from "react";

interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  name: string;
  label?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  /** "list" = シンプルリスト / "card" = カード型 */
  variant?: "list" | "card";
  error?: string;
  className?: string;
}

export function RadioGroup({
  name,
  label,
  options,
  value,
  onChange,
  variant = "list",
  error,
  className = "",
}: RadioGroupProps) {
  const groupId = useId();

  if (variant === "card") {
    return (
      <fieldset
        className={["space-y-2", className].filter(Boolean).join(" ")}
        aria-describedby={error ? `${groupId}-error` : undefined}
      >
        {label && (
          <legend className="text-sm font-medium text-slate-900 mb-2">
            {label}
          </legend>
        )}
        <div className="space-y-2">
          {options.map((opt) => {
            const isSelected = value === opt.value;
            const optionId = `${groupId}-${opt.value}`;
            return (
              <label
                key={opt.value}
                htmlFor={optionId}
                className={[
                  "flex items-start gap-3 rounded-lg border-2 p-4 cursor-pointer transition-colors duration-150",
                  isSelected
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 bg-white hover:border-slate-300",
                  opt.disabled ? "opacity-50 cursor-not-allowed" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <input
                  type="radio"
                  id={optionId}
                  name={name}
                  value={opt.value}
                  checked={isSelected}
                  disabled={opt.disabled}
                  onChange={() => onChange(opt.value)}
                  className="mt-0.5 h-4 w-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                />
                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-slate-900">
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span className="block mt-0.5 text-sm text-slate-500">
                      {opt.description}
                    </span>
                  )}
                </div>
              </label>
            );
          })}
        </div>
        {error && (
          <p id={`${groupId}-error`} className="mt-1.5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
      </fieldset>
    );
  }

  // variant === "list"
  return (
    <fieldset
      className={["space-y-1", className].filter(Boolean).join(" ")}
      aria-describedby={error ? `${groupId}-error` : undefined}
    >
      {label && (
        <legend className="text-sm font-medium text-slate-900 mb-2">
          {label}
        </legend>
      )}
      <div className="space-y-2">
        {options.map((opt) => {
          const optionId = `${groupId}-${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={optionId}
              className={[
                "flex items-start gap-3 cursor-pointer",
                opt.disabled ? "opacity-50 cursor-not-allowed" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <input
                type="radio"
                id={optionId}
                name={name}
                value={opt.value}
                checked={value === opt.value}
                disabled={opt.disabled}
                onChange={() => onChange(opt.value)}
                className="mt-0.5 h-4 w-4 text-blue-600 border-slate-300 focus:ring-blue-500"
              />
              <div className="flex-1 min-w-0">
                <span className="block text-sm text-slate-900">
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="block mt-0.5 text-xs text-slate-500">
                    {opt.description}
                  </span>
                )}
              </div>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`${groupId}-error`} className="mt-1.5 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

// 使用例:
// const [plan, setPlan] = useState("pro");
// <RadioGroup
//   name="plan"
//   label="プランを選択"
//   variant="card"
//   value={plan}
//   onChange={setPlan}
//   options={[
//     { value: "free", label: "Free", description: "個人利用向け" },
//     { value: "pro", label: "Pro", description: "チーム向け — ¥1,980/月" },
//     { value: "enterprise", label: "Enterprise", description: "大規模組織向け" },
//   ]}
// />
