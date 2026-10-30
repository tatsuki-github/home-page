import { type ButtonHTMLAttributes, forwardRef } from 'react';
import Link from '@original/compat/Link';
import { COMMON_STYLES } from '@original/lib/config/ui';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

interface ButtonLinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  href: string;
  external?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * ボタンコンポーネント — Refactoring UI アクション階層準拠
 *
 * Primary:   塗りつぶし（1 画面 1-2 個）
 * Secondary: ボーダーボタン
 * Tertiary:  テキストボタン
 * Accent:    オレンジ塗りつぶし（CTA）
 * Danger:    赤系（破壊的操作）
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--green-600)] text-white hover:bg-[var(--green-700)] border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--ink)] hover:shadow-[4px_4px_0_var(--ink)]',
  secondary:
    'border-2 border-[var(--neutral-300)] text-[var(--neutral-700)] hover:bg-[var(--neutral-100)] hover:border-[var(--neutral-400)]',
  tertiary:
    'text-[var(--green-600)] hover:text-[var(--green-800)] hover:bg-[var(--green-50)]',
  accent:
    'bg-[var(--mustard-500)] hover:bg-[var(--mustard-400)] border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--ink)] hover:shadow-[4px_4px_0_var(--ink)]',
  danger:
    'bg-[var(--red-500)] text-white hover:bg-[var(--red-600)] shadow-[0_2px_8px_rgba(220,50,50,0.25)] hover:shadow-[0_4px_12px_rgba(220,50,50,0.35)]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm min-h-[36px]',
  md: 'px-5 py-2.5 text-base min-h-[44px]',
  lg: 'px-8 py-3 text-lg min-h-[48px]',
};

function getClasses(variant: ButtonVariant, size: ButtonSize, fullWidth: boolean, className: string) {
  const baseClasses = `inline-flex items-center justify-center font-semibold ${COMMON_STYLES.rounded} ${COMMON_STYLES.transition} transform hover:-translate-y-0.5 active:translate-y-0`;
  return `${baseClasses} ${variantStyles[variant]} ${sizeStyles[size]} ${fullWidth ? 'w-full' : ''} ${className}`;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const classes = `${getClasses(variant, size, fullWidth, className)} disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none`;

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? '処理中...' : children}
      </button>
    );
  }
);

Button.displayName = 'Button';

/**
 * リンクボタンコンポーネント — <a> として描画（ボタンと同じ見た目）
 * 内部リンクは Next.js Link、外部リンクは <a target="_blank">
 */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  href,
  external = false,
  className = '',
  style,
  children,
}: ButtonLinkProps) {
  const classes = getClasses(variant, size, fullWidth, className);

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        style={style}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} style={style}>
      {children}
    </Link>
  );
}

