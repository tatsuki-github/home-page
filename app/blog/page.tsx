import { getPostsByCategory } from '@/lib/posts/repository';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ブログ | 福岡ランナーズ基地',
  description: '福岡ランナーズ基地のブログ — シリーズごとの記事を新着順にお届けします',
};

// ─── ブログシリーズ定義 ───
// Effective TypeScript 項目35: リテラル型とテンプレートリテラル型で精度の高い型
interface BlogSeries {
  readonly tag: string;
  readonly thumbnail: string;
  readonly link: string;
  readonly title: string;
}

const BLOG_SERIES: readonly BlogSeries[] = [
  {
    tag: 'クラブ紹介',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/club.jpg',
    link: '/club_introduce',
    title: 'クラブ紹介',
  },
  {
    tag: 'FABPROマラソン部',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/marathon.jpg',
    link: '/fabpro_marathon',
    title: 'FABPROマラソン',
  },
  {
    tag: 'まきしの部屋',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/article.webp',
    link: '/makishi_room',
    title: 'まきしの部屋',
  },
];

export default async function BlogPage() {
  const allPosts = await getPostsByCategory('article');

  const renderedSeries = BLOG_SERIES.map((series) => {
    const seriesPosts = allPosts
      .filter((post) => post.tags?.includes(series.tag))
      .slice(0, 3);

    if (seriesPosts.length === 0) return null;

    return (
      <section
        key={series.tag}
        className="w-full flex flex-wrap justify-center mb-12 md:mb-24 gap-0"
      >
        <article
          className="w-full md:w-1/2 h-auto p-4 md:p-6 bg-[var(--neutral-50)] overflow-hidden rounded-l-lg"
          style={{ boxShadow: 'var(--shadow-md)' }}
        >
          <Link href={series.link} className="block w-full h-auto group">
            <div className="w-full relative before:content-[''] before:block before:pt-[75%] rounded-lg overflow-hidden">
              <Image
                src={series.thumbnail}
                alt={series.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>
        </article>
        <article
          className="w-full md:w-1/2 h-auto p-4 md:p-6 bg-[var(--neutral-50)] overflow-hidden rounded-r-lg"
          style={{ boxShadow: 'var(--shadow-md)' }}
        >
          {seriesPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/posts/${encodeURIComponent(post.slug)}`}
              className="group"
            >
              <div className="flex justify-center items-center py-3 rounded-lg hover:bg-[var(--neutral-100)] transition-colors px-2">
                <Image
                  src={
                    post.thumbnail ||
                    'https://fukuokarunning.blob.core.windows.net/images/noimage.webp'
                  }
                  alt={post.title}
                  width={120}
                  height={120}
                  className="w-[50%] h-[120px] md:w-[30%] md:h-[30%] object-cover rounded-lg"
                  sizes="(max-width: 768px) 50vw, 30vw"
                />
                <div className="w-[50%] md:w-[66%] pl-4 pt-0 pb-0 md:p-4">
                  <p className="text-xs text-[var(--neutral-400)] mb-1">
                    {format(new Date(post.date), 'yyyy-MM-dd')}
                  </p>
                  <h3 className="text-base md:text-lg leading-relaxed font-semibold text-[var(--neutral-900)] group-hover:text-[var(--green-600)] transition-colors">
                    {post.title}
                  </h3>
                </div>
              </div>
            </Link>
          ))}
        </article>
      </section>
    );
  }).filter(Boolean);

  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row pt-8 md:pt-12">
      <main className="w-full">
        <h1 className="section-heading arial mb-8 md:mb-12">ブログ</h1>
        {renderedSeries.length > 0 ? (
          renderedSeries
        ) : (
          <EmptyState
            emoji="📰"
            heading="記事がまだありません"
            description="記事が公開され次第こちらに表示されます"
            ctaLabel="トップへ戻る"
            ctaHref="/"
          />
        )}
      </main>
    </div>
  );
}
