import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { BlogCategoryFilter } from '@/components/blog/BlogCategoryFilter';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ブログ | 福岡ランナーズ基地',
  description: '福岡ランナーズ基地のブログ — クラブ紹介、FABPROマラソン部、まきしの部屋の記事をお届けします',
};

const BLOG_TAGS = ['クラブ紹介', 'FABPROマラソン部', 'まきしの部屋'] as const;

interface BlogPageProps {
  searchParams: Promise<{ tag?: string; s?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const activeTag = params.tag ?? '';
  const keyword = params.s ?? '';

  let posts = await getPostsByCategory('article');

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
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row pt-8 md:pt-12">
      <main className="w-full">
        <h1 className="section-heading arial mb-8 md:mb-12">ブログ</h1>

        <BlogCategoryFilter
          tags={BLOG_TAGS}
          activeTag={activeTag}
          keyword={keyword}
        />

        <p className="text-sm text-[var(--neutral-500)] mb-6">
          {posts.length} 件
        </p>

        {posts.length > 0 ? (
          <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {posts.map((post, i) => (
              <ScrollReveal key={post.slug} delay={i <= 2 ? (i % 3 as 0 | 1 | 2) : 0}>
                <PostCardCategory post={post} />
              </ScrollReveal>
            ))}
          </section>
        ) : (
          <EmptyState
            emoji="📰"
            heading="記事が見つかりません"
            description="検索条件を変えてお試しください"
            ctaLabel="すべて表示"
            ctaHref="/blog"
          />
        )}
      </main>
    </div>
  );
}
