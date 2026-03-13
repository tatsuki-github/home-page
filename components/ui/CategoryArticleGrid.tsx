import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardArticle } from './PostCardArticle';
import { Pagination } from './Pagination';
import { EmptyState } from './EmptyState';
import { ScrollReveal } from './ScrollReveal';
import { Breadcrumbs } from './Breadcrumbs';

interface CategoryArticleGridProps {
  tag: string;
  heading: string;
  baseUrl: string;
  breadcrumbLabel: string;
  emptyEmoji: string;
  emptyDescription: string;
  currentPage: number;
}

const POSTS_PER_PAGE = 9;

export async function CategoryArticleGrid({
  tag,
  heading,
  baseUrl,
  breadcrumbLabel,
  emptyEmoji,
  emptyDescription,
  currentPage,
}: CategoryArticleGridProps) {
  const allPosts = await getPostsByCategory('article');
  const filteredPosts = allPosts.filter((post) => post.tags?.includes(tag));

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE,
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
            { label: breadcrumbLabel },
          ]}
        />
        <h1 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
          {heading}
        </h1>

        {paginatedPosts.length > 0 ? (
          <>
            <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {paginatedPosts.map((post, i) => (
                <ScrollReveal key={post.slug} delay={i <= 2 ? (i as 0 | 1 | 2) : 0} className="h-full">
                  <PostCardArticle post={post} />
                </ScrollReveal>
              ))}
            </section>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl={baseUrl}
              />
            )}
          </>
        ) : (
          <EmptyState
            emoji={emptyEmoji}
            heading="記事がまだありません"
            description={emptyDescription}
          />
        )}
      </main>
    </div>
  );
}
