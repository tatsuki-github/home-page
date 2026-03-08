/**
 * Switch — トグルスイッチ
 *
 * 設計原則（Refactoring UI §3-1 デフォルトの強化）:
 * - ブランドカラーのカスタムスタイルでデフォルトを強化
 * - 視覚的に ON/OFF が一目でわかる（色 + アニメーション）
 * - aria-checked / role="switch" でアクセシビリティ確保
 */

import { forwardRef, InputHTMLAttributes, useId, ReactNode } from "react";

type SwitchSize = "sm" | "md" | "lg";
type SwitchVariant = "blue" | "green" | "purple";

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: ReactNode;
  description?: string;
  size?: SwitchSize;
  variant?: SwitchVariant;
  /** ラベルを左側に配置する */
  labelLeft?: boolean;
}

const sizeConfig: Record<SwitchSize, { track: string; thumb: string; translate: string }> = {
  sm: { track: "h-5 w-9",  thumb: "h-4 w-4",  translate: "translate-x-4" },
  md: { track: "h-6 w-11", thumb: "h-5 w-5",  translate: "translate-x-5" },
  lg: { track: "h-7 w-14", thumb: "h-6 w-6",  translate: "translate-x-7" },
};

const variantOnClasses: Record<SwitchVariant, string> = {
  blue:   "bg-blue-600",
  green:  "bg-green-600",
  purple: "bg-purple-600",
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      label,
      description,
      size = "md",
      variant = "blue",
      labelLeft = false,
      id: propId,
      checked,
      disabled,
      className = "",
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = propId ?? generatedId;
    const sc = sizeConfig[size];

    const switchEl = (
      <span
        className={[
          "relative inline-flex flex-shrink-0 cursor-pointer items-center rounded-full",
          "transition-colors duration-200 ease-in-out",
          "focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500",
          checked ? variantOnClasses[variant] : "bg-slate-200",
          disabled ? "opacity-50 cursor-not-allowed" : "",
          sc.track,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          aria-checked={checked}
          className="sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className={[
            "inline-block rounded-full bg-white shadow-sm",
            "transform transition-transform duration-200 ease-in-out",
            "translate-x-0.5",
            checked ? sc.translate : "",
            sc.thumb,
          ]
            .filter(Boolean)
            .join(" ")}
        />
      </span>
    );

    if (!label && !description) return switchEl;

    return (
      <label
        htmlFor={id}
        className={[
          "flex items-start gap-3",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          labelLeft ? "flex-row-reverse justify-between" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {switchEl}
        <div className="leading-5">
          {label && (
            <span className="block text-sm font-medium text-slate-900">{label}</span>
          )}
          {description && (
            <span className="block mt-0.5 text-xs text-slate-500">{description}</span>
          )}
        </div>
      </label>
    );
  }
);

Switch.displayName = "Switch";

// 使用例:
// const [enabled, setEnabled] = useState(false);
//
// <Switch
//   checked={enabled}
//   onChange={(e) => setEnabled(e.target.checked)}
//   label="メール通知"
//   description="新しいメッセージをメールでお知らせします"
// />
//
// // 制御なし（defaultChecked）
// <Switch label="ダークモード" defaultChecked variant="purple" />
