/**
 * ButtonGroup / SplitButton — 関連アクションのグループ化
 *
 * 設計原則（Refactoring UI）:
 * - ボタン間のボーダーで区切り、外側の角丸のみ表示
 * - 主アクション + ドロップダウン の SplitButton パターン
 *
 * UX（Fitts's Law）: size md で min-h-[44px] を満たすパディング（py-2 / py-2.5）
 */

import { ButtonHTMLAttributes, ReactNode, useState, useRef, useEffect } from "react";

type Size = "sm" | "md" | "lg";
type Variant = "default" | "primary" | "danger";

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};

const variantClasses: Record<Variant, { base: string; active: string }> = {
  default: {
    base: "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-slate-500",
    active: "bg-slate-100 text-slate-900",
  },
  primary: {
    base: "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 focus-visible:ring-blue-500",
    active: "bg-blue-700 text-white",
  },
  danger: {
    base: "border-red-600 bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500",
    active: "bg-red-700 text-white",
  },
};

// ── GroupItem — 結合ボタンの個別ボタン ──────────────────────────

interface GroupItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  size?: Size;
  variant?: Variant;
}

export function GroupItem({
  active = false,
  size = "md",
  variant = "default",
  children,
  className = "",
  ...props
}: GroupItemProps) {
  const { base, active: activeClass } = variantClasses[variant];

  return (
    <button
      type="button"
      className={[
        "inline-flex items-center justify-center gap-1.5 font-medium",
        "border border-r-0 last:border-r",
        "first:rounded-l-md last:rounded-r-md",
        "focus:outline-none focus-visible:ring-2 focus-visible:z-10 focus-visible:ring-offset-0",
        "transition-colors",
        sizeClasses[size],
        active ? activeClass : base,
        className,
      ].join(" ")}
      aria-pressed={active}
      {...props}
    >
      {children}
    </button>
  );
}

// ── ButtonGroup — GroupItem をまとめるラッパー ──────────────────

interface ButtonGroupProps {
  children: ReactNode;
  label?: string; // aria-label
  className?: string;
}

export function ButtonGroup({ children, label, className = "" }: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex ${className}`}
    >
      {children}
    </div>
  );
}

// ── SplitButton — 主アクション + オプションドロップダウン ────────

interface SplitButtonAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

interface SplitButtonProps {
  label: string;
  onClick: () => void;
  actions: SplitButtonAction[];
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
}

export function SplitButton({
  label,
  onClick,
  actions,
  variant = "primary",
  size = "md",
  disabled = false,
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { base } = variantClasses[variant];

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ESC で閉じる
  useEffect(() => {
    if (!open) return;
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex rounded-md shadow-sm">
      {/* 主アクションボタン */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={[
          "inline-flex items-center rounded-l-md border border-r-0 font-semibold",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          base,
          sizeClasses[size],
        ].join(" ")}
      >
        {label}
      </button>

      {/* ドロップダウントリガー */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="追加オプション"
        className={[
          "inline-flex items-center rounded-r-md border px-2",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          base,
        ].join(" ")}
      >
        <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* ドロップダウンメニュー */}
      {open && (
        <ul
          role="menu"
          className="absolute right-0 top-full mt-1 z-20 min-w-[160px] rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          {actions.map((action) => (
            <li key={action.label} role="none">
              <button
                role="menuitem"
                type="button"
                disabled={action.disabled}
                onClick={() => { action.onClick(); setOpen(false); }}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {action.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 使用例:
// // トグルグループ（ビュー切替など）
// const [view, setView] = useState<"list" | "grid" | "table">("list");
// <ButtonGroup label="表示形式">
//   {(["list", "grid", "table"] as const).map((v) => (
//     <GroupItem key={v} active={view === v} onClick={() => setView(v)}>
//       {v}
//     </GroupItem>
//   ))}
// </ButtonGroup>
//
// // SplitButton（保存オプション）
// <SplitButton
//   label="保存"
//   onClick={handleSave}
//   actions={[
//     { label: "下書き保存", onClick: handleDraft },
//     { label: "テンプレートとして保存", onClick: handleTemplate },
//   ]}
// />
