import { ButtonLink } from '@original/components/ui/Button';

interface EmptyStateProps {
  /** 装飾用の絵文字（デフォルト: 📄） */
  emoji?: string;
  /** メインの見出しテキスト */
  heading: string;
  /** 補助テキスト */
  description?: string;
  /** CTA ボタンラベル */
  ctaLabel?: string;
  /** CTA リンク先 */
  ctaHref?: string;
}

export function EmptyState({
  heading,
  description,
  ctaLabel,
  ctaHref,
}: EmptyStateProps) {
  return (
    <div className="text-center py-16 md:py-20 px-6 rounded-lg bg-[var(--neutral-100)] my-8">
      <p className="text-lg font-semibold text-[var(--neutral-700)] mb-2">
        {heading}
      </p>
      {description && (
        <p className="text-sm text-[var(--neutral-400)] mb-6">{description}</p>
      )}
      {ctaLabel && ctaHref && (
        <ButtonLink href={ctaHref}>
          {ctaLabel}
        </ButtonLink>
      )}
    </div>
  );
}
