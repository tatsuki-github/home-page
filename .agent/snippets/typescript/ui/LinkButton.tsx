/**
 * LinkButton — アンカー要素をボタンスタイルで表示
 *
 * 設計原則（Refactoring UI §2a アクション階層）:
 * - Button と同じ階層 / サイズバリエーションを持つ
 * - HTML セマンティクスは <a> を維持（SPA ルーターと親和性が高い）
 * - 外部リンクは自動で target="_blank" + rel="noopener noreferrer"
 * - disabled 状態: pointer-events: none + opacity で無効化表現
 */

import { AnchorHTMLAttributes, forwardRef, ReactNode } from "react";

type Variant = "primary" | "secondary" | "tertiary" | "danger";
type Size = "sm" | "md" | "lg";

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  disabled?: boolean;
  /** true の場合 target="_blank" + rel を自動付与 */
  external?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 focus-visible:ring-blue-500",
  secondary:
    "border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 active:bg-blue-100 focus-visible:ring-blue-500",
  tertiary:
    "text-blue-600 bg-transparent hover:bg-blue-50 active:bg-blue-100 focus-visible:ring-blue-500",
  danger:
    "bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-sm rounded",
  md: "px-6 py-3 text-base rounded-md",
  lg: "px-8 py-4 text-lg rounded-lg",
};

export const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      disabled = false,
      external = false,
      leftIcon,
      rightIcon,
      children,
      className = "",
      ...props
    },
    ref
  ) => {
    const externalProps = external
      ? { target: "_blank" as const, rel: "noopener noreferrer" }
      : {};

    return (
      <a
        ref={ref}
        href={disabled ? undefined : props.href}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={[
          "inline-flex items-center justify-center gap-2 font-semibold no-underline",
          "transition-colors duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth ? "w-full" : "",
          disabled ? "opacity-50 pointer-events-none cursor-not-allowed" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...(disabled ? {} : externalProps)}
        {...props}
        {...(disabled ? { href: undefined } : {})}
      >
        {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
        {children}
        {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
      </a>
    );
  }
);

LinkButton.displayName = "LinkButton";

// 使用例:
// <LinkButton href="/signup">アカウント作成</LinkButton>
// <LinkButton href="/docs" variant="secondary" size="sm" external>
//   ドキュメント ↗
// </LinkButton>
// <LinkButton href="/delete" variant="danger" disabled>削除</LinkButton>
