import { ButtonLink } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - ページが見つかりません | FABPRO',
  description: 'ページが見つかりません',
};

export default function NotFound() {
  return (
    <main id="main" className="container mx-auto mt-20 px-8">
      <div className="text-center py-24 max-w-lg mx-auto">
        {/* イラスト */}
        <div className="text-8xl mb-6">🏃‍♂️</div>
        <h1 className="text-5xl md:text-6xl font-bold text-[var(--neutral-900)] mb-4">404</h1>
        <p className="text-xl text-[var(--neutral-600)] mb-3">
          ページが見つかりませんでした
        </p>
        <p className="text-sm text-[var(--neutral-400)] mb-10">
          URLが正しいか確認するか、下のボタンからホームに戻ってください。
        </p>
        <ButtonLink href="/" size="lg">
          ホームに戻る
        </ButtonLink>
      </div>
    </main>
  );
}
