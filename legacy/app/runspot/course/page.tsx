import { EmptyState } from '@/components/ui/EmptyState';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'コース | ランスポット情報 | 福岡ランナーズ基地',
  description: '福岡のおすすめランニングコース情報',
};

export default function RunspotCoursePage() {
  // TODO: コースカテゴリの記事が追加され次第、SearchForm + PostGrid パターンに移行
  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main id="main" className="w-full">
        <Breadcrumbs items={[
          { label: 'ホーム', href: '/' },
          { label: 'ランスポット情報', href: '/runspot' },
          { label: 'コース' },
        ]} />
        <h1 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>コース</h1>
        <EmptyState
          emoji="🏃"
          heading="おすすめコース情報 準備中"
          description="福岡のおすすめランニングコースを近日公開予定です"
          ctaLabel="ランスポットに戻る"
          ctaHref="/runspot"
        />
      </main>
    </div>
  );
}
