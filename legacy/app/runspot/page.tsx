import { CategoryCard } from '@/components/ui/CategoryCard';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ランスポット情報 | 福岡ランナーズ基地',
  description: '福岡のランニングスポット情報。陸上競技場・公園・おすすめコースをカテゴリ別に探せます。',
};

// ─── ランスポットのサブカテゴリ定義 ───
// Effective TypeScript 項目35: string より精度の高い型
interface RunspotCategory {
  readonly href: string;
  readonly image: string;
  readonly alt: string;
  readonly description: string;
}

const RUNSPOT_CATEGORIES: readonly RunspotCategory[] = [
  {
    href: '/runspot/stadium',
    image: 'https://fukuokarunning.blob.core.windows.net/images/practice_place.webp',
    alt: '陸上競技場',
    description: '福岡県内の陸上競技場の情報をまとめています',
  },
  {
    href: '/runspot/park',
    image: 'https://fukuokarunning.blob.core.windows.net/images/article.webp',
    alt: '公園',
    description: 'ランニングに適した公園情報をまとめています',
  },
  {
    href: '/runspot/course',
    image: 'https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp',
    alt: 'コース',
    description: 'おすすめのランニングコースを紹介しています',
  },
];

export default function RunspotPage() {
  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main id="main" className="w-full">
        <Breadcrumbs items={[
          { label: 'ホーム', href: '/' },
          { label: 'ランスポット情報' },
        ]} />

        {/* Primary: ページ見出し */}
        <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
          <h1 className="section-heading arial mb-2">ランスポット情報</h1>
          {/* Secondary: コンテキスト補足 */}
          <p
            className="text-[var(--neutral-500)] max-w-lg mx-auto"
            style={{ fontSize: 'var(--text-base)' }}
          >
            カテゴリを選んでランニングスポットを探しましょう
          </p>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {RUNSPOT_CATEGORIES.map((cat, i) => (
            <ScrollReveal key={cat.href} delay={i as 0 | 1 | 2}>
              <CategoryCard href={cat.href} image={cat.image} alt={cat.alt} />
              <p
                className="text-[var(--neutral-500)] text-center"
                style={{ marginTop: 'var(--space-3)', fontSize: 'var(--text-sm)' }}
              >
                {cat.description}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </main>
    </div>
  );
}
