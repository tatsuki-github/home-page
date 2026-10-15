import { ButtonLink } from '@/components/ui/Button';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - ページが見つかりません | 福岡ランナーズ基地',
  description: 'ページが見つかりません',
};

/* Peak-End Rule: ネガティブピークの軽減—ユーモアと回復オプションでストレスを緩和 */
const RECOVERY_LINKS = [
  { href: '/runspot', label: '🏃 ランスポットを探す' },
  { href: '/article', label: '📰 ブログを読む' },
  { href: '/race', label: '🏆 大会情報' },
  { href: '/links', label: '🔗 リンク集' },
] as const;

export default function NotFound() {
  return (
    <main id="main" className="container mx-auto mt-20 px-8">
      <div className="text-center py-16 md:py-24 max-w-lg mx-auto">
        {/* イラスト */}
        <div className="text-8xl mb-4">🏃‍♂️</div>
        <h1 className="text-5xl md:text-6xl font-bold text-[var(--neutral-900)] mb-3" style={{ fontFamily: 'var(--font-oswald), Arial, sans-serif' }}>404</h1>
        <p className="text-xl text-[var(--neutral-600)] mb-2">
          ページが見つかりませんでした
        </p>
        <p className="text-sm text-[var(--neutral-400)] mb-8">
          お探しのページは移動または削除された可能性があります。
        </p>
        <ButtonLink href="/" size="lg" className="mb-10">
          ホームに戻る
        </ButtonLink>

        {/* Hick's Law: 回復オプションを段階的に提示 */}
        <div className="mt-6 pt-8 border-t border-[var(--neutral-200)]">
          <p className="text-sm font-medium text-[var(--neutral-500)] mb-4">人気のコンテンツ</p>
          <div className="grid grid-cols-2 gap-3">
            {RECOVERY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[var(--green-700)] hover:text-[var(--green-500)] hover:bg-[var(--green-50)] rounded-lg py-3 px-4 transition-colors border border-[var(--neutral-200)] hover:border-[var(--green-300)]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
