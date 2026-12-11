import { PostCardCategory } from '@original/components/ui/PostCardCategory';
import { BlogCategoryFilter } from '@original/components/blog/BlogCategoryFilter';
import { EmptyState } from '@original/components/ui/EmptyState';
import { ScrollReveal } from '@original/components/ui/ScrollReveal';
import { Breadcrumbs } from '@original/components/ui/Breadcrumbs';
import {
  extractParkAreas,
  extractParkMunicipalityTags,
  isPublishedParkPost,
  isValidFukuokaArea,
  matchesParkArea,
  matchesParkMunicipality,
} from '@original/lib/park-tags';


export const metadata = {
  title: '公園 | ランスポット情報 | 福岡ランナーズ基地',
  description: '福岡のランニングに適した公園情報。地域・用途で絞り込み検索できます。',
};


export default function RunspotParkPage({allPosts,searchParams:params={}}: {allPosts: import("@original/types/post").PostMetadata[];searchParams?:Record<string,string>}) {
  const rawArea = params.area ?? '';
  const activeArea = isValidFukuokaArea(rawArea) ? rawArea : '';
  const activeTag = params.tag ?? '';
  const keyword = params.s ?? '';

  const trainingPosts = allPosts.filter(isPublishedParkPost);
  const parkAreas = extractParkAreas(trainingPosts);
  const parkTags = extractParkMunicipalityTags(trainingPosts, activeArea);

  let posts = trainingPosts;

  if (activeArea) {
    posts = posts.filter((post) => matchesParkArea(post, activeArea));
  }

  if (activeTag) {
    posts = posts.filter((post) => matchesParkMunicipality(post, activeTag));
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
            { label: '公園' },
          ]}
        />
        <h1 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
          公園
        </h1>

        <BlogCategoryFilter
          areas={parkAreas}
          activeArea={activeArea}
          tags={parkTags}
          activeTag={activeTag}
          keyword={keyword}
          baseUrl="/runspot/park"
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
            emoji="🌳"
            heading="該当する公園が見つかりません"
            description="検索条件を変更して再度お試しください"
            ctaLabel="すべて表示"
            ctaHref="/runspot/park"
          />
        )}
      </main>
    </div>
  );
}
