import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardArticle } from '@/components/ui/PostCardArticle';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPROマラソン部 | 福岡ランナーズ基地',
  description: 'FABPROマラソン部の活動レポート・大会結果の記事一覧。',
};

interface FabproMarathonPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function FabproMarathonPage({ searchParams }: FabproMarathonPageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;
  const postsPerPage = 9;

  const allPosts = await getPostsByCategory('article');
  const filteredPosts = allPosts.filter((post) =>
    post.tags?.includes('FABPROマラソン部'),
  );

  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage,
  );

  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main id="main" className="w-full">
        <Breadcrumbs
          items={[
            { label: 'ホーム', href: '/' },
            { label: 'ブログ', href: '/article' },
            { label: 'FABPROマラソン部' },
          ]}
        />
        <h1 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
          FABPROマラソン
        </h1>

        {paginatedPosts.length > 0 ? (
          <>
            <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {paginatedPosts.map((post, i) => (
                <ScrollReveal key={post.slug} delay={i <= 2 ? (i as 0 | 1 | 2) : 0}>
                  <PostCardArticle post={post} />
                </ScrollReveal>
              ))}
            </section>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl="/fabpro_marathon"
              />
            )}
          </>
        ) : (
          <EmptyState
            emoji="🏅"
            heading="記事がまだありません"
            description="FABPROマラソン部の活動レポートをお届けします"
          />
        )}
      </main>
    </div>
  );
}
