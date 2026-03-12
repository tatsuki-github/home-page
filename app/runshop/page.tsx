import { ButtonLink } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ランショップ紹介 | 福岡ランナーズ基地',
  description: '福岡のランニングショップ紹介 — 準備中です',
};

export default function RunshopPage() {
  return (
    <div className="container mx-auto max-w-[720px] px-4 md:px-6 lg:px-8 pt-8 md:pt-12">
      <main className="w-full">
        <h1 className="section-heading arial mb-8 md:mb-12">ランショップ紹介</h1>
        <div
          className="rounded-lg border border-[var(--neutral-200)] bg-[var(--neutral-50)] p-12 md:p-16 text-center"
          style={{ boxShadow: 'var(--shadow-md)' }}
        >
          <div className="text-5xl mb-6" role="img" aria-label="ランニングシューズ">
            👟
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--neutral-800)] mb-3">
            Coming Soon
          </h2>
          <p className="text-base text-[var(--neutral-500)] mb-8 max-w-md mx-auto leading-relaxed">
            福岡のランニングショップ情報を準備中です。
            <br />
            公開までしばらくお待ちください。
          </p>
          <ButtonLink href="/" variant="accent" size="lg">
            トップへ戻る
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
