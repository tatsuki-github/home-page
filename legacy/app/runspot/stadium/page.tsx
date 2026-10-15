import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { BlogCategoryFilter } from '@/components/blog/BlogCategoryFilter';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '陸上競技場 | ランスポット情報 | 福岡ランナーズ基地',
  description: '福岡県内の陸上競技場情報。地域・種目で絞り込み検索できます。',
};

const STADIUM_TAGS = ['福岡市', '久留米市', '北九州市'] as const;

interface StadiumPageProps {
  searchParams: Promise<{ tag?: string; s?: string }>;
}

export default async function RunspotStadiumPage({ searchParams }: StadiumPageProps) {
  const params = await searchParams;
  const activeTag = params.tag ?? '';
  const keyword = params.s ?? '';

  let posts = await getPostsByCategory('stadium');

  if (activeTag) {
    posts = posts.filter((post) => post.tags?.includes(activeTag));
  }

  if (keyword) {
    const lower = keyword.toLowerCase();
    posts = posts.filter(
      (post) =>
        post.title.toLowerCase().includes(lower) ||
        post.excerpt?.toLowerCase().includes(lower)
    );
  }

  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main id="main" className="w-full">
        <Breadcrumbs
          items={[
            { label: 'ホーム', href: '/' },
            { label: 'ランスポット情報', href: '/runspot' },
            { label: '陸上競技場' },
          ]}
        />
        <h1 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
          陸上競技場
        </h1>

        <BlogCategoryFilter
          tags={STADIUM_TAGS}
          activeTag={activeTag}
          keyword={keyword}
          baseUrl="/runspot/stadium"
        />

        <p className="text-sm text-[var(--neutral-500)] mb-6">{posts.length} 件</p>

        {posts.length > 0 ? (
          <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {posts.map((post, i) => (
              <ScrollReveal key={post.slug} delay={i <= 2 ? (i as 0 | 1 | 2) : 0}>
                <PostCardCategory post={post} />
              </ScrollReveal>
            ))}
          </section>
        ) : (
          <EmptyState
            emoji="🏟️"
            heading="該当する競技場が見つかりません"
            description="検索条件を変更して再度お試しください"
            ctaLabel="すべて表示"
            ctaHref="/runspot/stadium"
          />
        )}
      </main>
    </div>
  );
}
