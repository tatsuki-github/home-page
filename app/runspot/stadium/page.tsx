import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { SearchForm } from '@/components/ui/SearchForm';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '陸上競技場 | ランスポット情報 | 福岡ランナーズ基地',
  description: '福岡県内の陸上競技場情報。地域・種目で絞り込み検索できます。',
};

interface StadiumPageProps {
  searchParams: Promise<{ page?: string; s?: string; check01?: string; check02?: string }>;
}

export default async function RunspotStadiumPage({ searchParams }: StadiumPageProps) {
  const params = await searchParams;
  const currentPage = parseInt(params.page || '1', 10);
  const postsPerPage = 30;

  let posts = await getPostsByCategory('stadium');

  if (params.s) {
    const keyword = params.s.toLowerCase();
    posts = posts.filter(
      (post) =>
        post.title.toLowerCase().includes(keyword) ||
        post.excerpt?.toLowerCase().includes(keyword)
    );
  }

  if (params.check01) {
    const selectedTags = params.check01.split(',');
    posts = posts.filter(
      (post) => post.tags && selectedTags.every((tag) => post.tags!.includes(tag))
    );
  }

  if (params.check02) {
    const selectedTags = params.check02.split(',');
    posts = posts.filter(
      (post) => post.tags && selectedTags.every((tag) => post.tags!.includes(tag))
    );
  }

  const totalPages = Math.ceil(posts.length / postsPerPage);
  const paginatedPosts = posts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );

  const tags = {
    region: ['福岡市', '久留米市', '北九州市'],
    event: ['短距離', '中距離', '長距離', 'リレー', 'フィールド'],
  };

  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main id="main" className="w-full">
        <Breadcrumbs items={[
          { label: 'ホーム', href: '/' },
          { label: 'ランスポット情報', href: '/runspot' },
          { label: '陸上競技場' },
        ]} />
        <h1 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>陸上競技場</h1>
        <SearchForm category="stadium" tags={tags} />
        {paginatedPosts.length > 0 ? (
          <>
            <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {paginatedPosts.map((post, i) => (
                <ScrollReveal key={post.slug} delay={i <= 2 ? (i as 0 | 1 | 2) : 0}>
                  <PostCardCategory post={post} />
                </ScrollReveal>
              ))}
            </section>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              baseUrl="/runspot/stadium"
            />
          </>
        ) : (
          <EmptyState
            emoji="🏟️"
            heading="該当する競技場が見つかりません"
            description="検索条件を変更して再度お試しください"
          />
        )}
      </main>
    </div>
  );
}
