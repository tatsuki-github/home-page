import { getPostsByCategory } from '@/lib/posts/repository';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ブログ | 福岡ランナーズ基地',
  description:
    '福岡ランナーズ基地のブログ一覧。クラブ紹介・マラソン部レポート・まきしの部屋など、福岡のランニング情報をお届けします。',
};

/* ─── セクション定義 ─── */
interface ArticleSection {
  readonly tag: string;
  readonly thumbnail: string;
  readonly link: string;
  readonly title: string;
  /** Von Restorff — 各セクションを色で差別化 */
  readonly accent: string;
  readonly emoji: string;
  readonly description: string;
}

const sections: readonly ArticleSection[] = [
  {
    tag: 'クラブ紹介',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/club.jpg',
    link: '/club_introduce',
    title: 'クラブ紹介',
    accent: 'var(--green-500)',
    emoji: '🏃',
    description: '福岡で活動するランニングクラブを紹介',
  },
  {
    tag: 'FABPROマラソン部',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/marathon.jpg',
    link: '/fabpro_marathon',
    title: 'FABPROマラソン',
    accent: 'var(--mustard-500)',
    emoji: '🏅',
    description: 'FABPROマラソン部の活動レポート',
  },
  {
    tag: 'まきしの部屋',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/article.webp',
    link: '/makishi_room',
    title: 'まきしの部屋',
    accent: 'var(--blue-500)',
    emoji: '✍️',
    description: 'まきしによるコラム・エッセイ',
  },
] as const;

export default async function ArticlePage() {
  const allPosts = await getPostsByCategory('article');

  // Miller's Law — 各セクション最大3件でチャンキング
  const sectionData = sections.map((section) => {
    const posts = allPosts
      .filter((post) => post.tags?.includes(section.tag))
      .slice(0, 3);
    const totalCount = allPosts.filter((post) =>
      post.tags?.includes(section.tag),
    ).length;
    return { section, posts, totalCount };
  });

  const hasAnySections = sectionData.some((s) => s.posts.length > 0);

  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main id="main" className="w-full">
        <Breadcrumbs
          items={[{ label: 'ホーム', href: '/' }, { label: 'ブログ' }]}
        />

        {/* Primary: ページ見出し */}
        <div className="text-center" style={{ marginBottom: 'var(--space-12)' }}>
          <h1 className="section-heading arial mb-3">BLOG</h1>
          {/* Secondary: サブテキストでコンテキスト補足 */}
          <p
            className="text-[var(--neutral-500)] max-w-lg mx-auto"
            style={{ fontSize: 'var(--text-base)' }}
          >
            クラブ紹介・マラソン部レポート・コラムなど、
            <br className="hidden sm:block" />
            福岡ランナーズ基地の最新情報をお届けします。
          </p>
        </div>

        {hasAnySections ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
            {sectionData.map(({ section, posts, totalCount }, sectionIdx) => {
              if (posts.length === 0) return null;

              return (
                <ScrollReveal
                  key={section.tag}
                  delay={sectionIdx <= 2 ? (sectionIdx as 0 | 1 | 2) : 0}
                >
                  {/* Von Restorff — border-top アクセントで差別化 */}
                  <section
                    className="rounded-xl overflow-hidden bg-white"
                    style={{
                      boxShadow: 'var(--shadow-md)',
                      borderTop: `3px solid ${section.accent}`,
                    }}
                  >
                    <div className="grid md:grid-cols-2">
                      {/* 左: セクションサムネイル */}
                      <Link
                        href={section.link}
                        className="block group relative"
                      >
                        <div className="relative w-full aspect-[4/3] overflow-hidden">
                          <Image
                            src={section.thumbnail}
                            alt={section.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {/* グラデーションオーバーレイ + タイトル */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                          <div className="absolute bottom-0 left-0 w-full p-5 md:p-6">
                            <span className="text-2xl mb-1 block" aria-hidden="true">
                              {section.emoji}
                            </span>
                            <h2
                              className="text-white font-bold text-left mb-1"
                              style={{
                                fontSize: 'var(--text-2xl)',
                                textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                              }}
                            >
                              {section.title}
                            </h2>
                            {/* Tertiary: 説明テキスト */}
                            <p className="text-white/80 text-sm mb-0">
                              {section.description}
                            </p>
                          </div>
                        </div>
                      </Link>

                      {/* 右: 記事リスト */}
                      <div className="flex flex-col">
                        {/* セクションヘッダー + 記事数バッジ */}
                        <div
                          className="flex items-center justify-between border-b border-[var(--neutral-200)]"
                          style={{ padding: 'var(--space-3) var(--space-4)' }}
                        >
                          <h3
                            className="font-bold text-[var(--neutral-900)]"
                            style={{ fontSize: 'var(--text-sm)' }}
                          >
                            最新の記事
                          </h3>
                          <span
                            className="inline-flex items-center rounded-full font-semibold text-white"
                            style={{
                              fontSize: 'var(--text-xs)',
                              padding: '2px 10px',
                              backgroundColor: section.accent,
                            }}
                          >
                            {totalCount}件
                          </span>
                        </div>

                        {/* 記事一覧 */}
                        <div className="flex-1" style={{ padding: 'var(--space-3) var(--space-4)' }}>
                          <div className="divide-y divide-[var(--neutral-200)]">
                            {posts.map((post) => (
                              <Link
                                key={post.slug}
                                href={`/posts/${encodeURIComponent(post.slug)}`}
                                className="group block"
                              >
                                <div
                                  className="flex items-center gap-3 md:gap-4 rounded-lg hover:bg-[var(--neutral-100)] transition-colors"
                                  style={{ padding: 'var(--space-3) var(--space-2)' }}
                                >
                                  <div className="w-16 h-16 md:w-20 md:h-20 flex-shrink-0 rounded-lg overflow-hidden">
                                    <Image
                                      src={
                                        post.thumbnail ||
                                        'https://fukuokarunning.blob.core.windows.net/images/noimage.webp'
                                      }
                                      alt={post.title}
                                      width={80}
                                      height={80}
                                      className="w-full h-full object-cover"
                                      sizes="80px"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    {/* Tertiary: 日付 */}
                                    <time
                                      dateTime={post.date}
                                      className="text-[var(--neutral-400)] mb-0.5 block font-medium tracking-wider"
                                      style={{ fontSize: 'var(--text-xs)' }}
                                    >
                                      {format(new Date(post.date), 'yyyy.MM.dd')}
                                    </time>
                                    {/* Primary: タイトル */}
                                    <h4
                                      className="leading-snug font-semibold text-[var(--neutral-900)] group-hover:text-[var(--green-600)] transition-colors line-clamp-2"
                                      style={{ fontSize: 'var(--text-sm)' }}
                                    >
                                      {post.title}
                                    </h4>
                                  </div>
                                  {/* 矢印アイコン — affordance */}
                                  <svg
                                    className="w-4 h-4 text-[var(--neutral-300)] group-hover:text-[var(--green-500)] transition-colors flex-shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M9 5l7 7-7 7"
                                    />
                                  </svg>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>

                        {/* Progressive Disclosure — もっと見る CTA */}
                        {totalCount > 3 && (
                          <div className="border-t border-[var(--neutral-200)]" style={{ padding: 'var(--space-3) var(--space-4)' }}>
                            <Link
                              href={section.link}
                              className="group/cta flex items-center justify-center gap-1.5 font-semibold text-[var(--green-600)] hover:text-[var(--green-700)] transition-colors"
                              style={{ fontSize: 'var(--text-sm)' }}
                            >
                              すべての記事を見る
                              <svg
                                className="w-4 h-4 transition-transform group-hover/cta:translate-x-0.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                                />
                              </svg>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                </ScrollReveal>
              );
            })}
          </div>
        ) : (
          <EmptyState
            emoji="📰"
            heading="記事がまだありません"
            description="記事が公開され次第こちらに表示されます"
            ctaLabel="トップへ戻る"
            ctaHref="/"
          />
        )}

        {/* Peak-End Rule — 記事ページ末尾の探索CTA */}
        {hasAnySections && (
          <ScrollReveal delay={0}>
            <div
              className="text-center rounded-xl bg-[var(--green-50)] border border-[var(--green-200)]"
              style={{
                marginTop: 'var(--space-16)',
                padding: 'var(--space-8) var(--space-6)',
              }}
            >
              <p
                className="font-bold text-[var(--neutral-900)]"
                style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}
              >
                もっと福岡ランナーズ基地を楽しもう
              </p>
              <p
                className="text-[var(--neutral-500)]"
                style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}
              >
                ランニングスポットや大会情報もチェック
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/runspot"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white font-semibold text-[var(--green-700)] hover:bg-[var(--green-100)] transition-colors"
                  style={{
                    fontSize: 'var(--text-sm)',
                    padding: 'var(--space-2) var(--space-4)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  🏞️ ランスポット
                </Link>
                <Link
                  href="/race"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white font-semibold text-[var(--green-700)] hover:bg-[var(--green-100)] transition-colors"
                  style={{
                    fontSize: 'var(--text-sm)',
                    padding: 'var(--space-2) var(--space-4)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  🏁 大会情報
                </Link>
                <Link
                  href="/stadium"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white font-semibold text-[var(--green-700)] hover:bg-[var(--green-100)] transition-colors"
                  style={{
                    fontSize: 'var(--text-sm)',
                    padding: 'var(--space-2) var(--space-4)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  🏟️ 競技場情報
                </Link>
              </div>
            </div>
          </ScrollReveal>
        )}
      </main>
    </div>
  );
}