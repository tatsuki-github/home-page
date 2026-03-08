/**
 * ToggleGroup — トグルボタングループ（排他選択 / 複数選択）
 *
 * 設計原則（Refactoring UI §2a アクション階層）:
 * - 選択状態: Primary カラーで塗りつぶし
 * - 非選択: Secondary スタイル（ボーダーのみ）
 * - 隣接ボタンのボーダーを結合しグループ感を表現
 * - ARIA radiogroup / toolbar パターン準拠
 */

import { ReactNode } from "react";

interface ToggleOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface ToggleGroupSingleProps {
  type?: "single";
  value: string;
  onChange: (value: string) => void;
}

interface ToggleGroupMultipleProps {
  type: "multiple";
  value: string[];
  onChange: (value: string[]) => void;
}

type ToggleGroupProps = {
  options: ToggleOption[];
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  /** グループのアクセシビリティラベル */
  ariaLabel?: string;
  className?: string;
} & (ToggleGroupSingleProps | ToggleGroupMultipleProps);

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};

export function ToggleGroup(props: ToggleGroupProps) {
  const {
    options,
    size = "md",
    fullWidth = false,
    ariaLabel,
    className = "",
  } = props;

  function isSelected(optValue: string): boolean {
    if (props.type === "multiple") {
      return props.value.includes(optValue);
    }
    return props.value === optValue;
  }

  function handleClick(optValue: string) {
    if (props.type === "multiple") {
      const next = props.value.includes(optValue)
        ? props.value.filter((v) => v !== optValue)
        : [...props.value, optValue];
      props.onChange(next);
    } else {
      props.onChange(optValue);
    }
  }

  return (
    <div
      role={props.type === "multiple" ? "toolbar" : "radiogroup"}
      aria-label={ariaLabel}
      className={[
        "inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5",
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {options.map((opt) => {
        const selected = isSelected(opt.value);

        return (
          <button
            key={opt.value}
            type="button"
            role={props.type === "multiple" ? undefined : "radio"}
            aria-checked={props.type === "multiple" ? undefined : selected}
            aria-pressed={props.type === "multiple" ? selected : undefined}
            disabled={opt.disabled}
            onClick={() => handleClick(opt.value)}
            className={[
              "inline-flex items-center justify-center rounded-md font-medium",
              "transition-all duration-150",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
              sizeClasses[size],
              fullWidth ? "flex-1" : "",
              selected
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700",
              opt.disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// 使用例:
// // 排他選択
// const [view, setView] = useState("grid");
// <ToggleGroup
//   value={view}
//   onChange={setView}
//   options={[
//     { value: "grid", label: "グリッド" },
//     { value: "list", label: "リスト" },
//     { value: "table", label: "テーブル" },
//   ]}
// />
//
// // 複数選択
// const [filters, setFilters] = useState<string[]>([]);
// <ToggleGroup
//   type="multiple"
//   value={filters}
//   onChange={setFilters}
//   options={[
//     { value: "active", label: "アクティブ" },
//     { value: "draft", label: "下書き" },
//     { value: "archived", label: "アーカイブ" },
//   ]}
// />
