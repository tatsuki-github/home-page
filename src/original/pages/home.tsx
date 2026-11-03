import Link from '@original/compat/Link';
import Image from '@original/compat/Image';
import { HeroSlider, type HeroSlide } from '@original/components/ui/HeroSlider';
import { getDefaultNoImageUrl } from '@original/lib/assets';
import { formatDate, normalizeDateTime } from '@original/lib/utils/date';
import type { PostMetadata } from '@original/types/post';

export const metadata = {
  title: '福岡ランナーズ基地',
  description: '走りたい気持ちを迷わず行動へ。福岡から発信するランニング情報サイトです。',
};

// 1枚目は動画、2枚目以降は写真。写真が決まったら末尾に { type: 'image', src, alt } を追加する。
// ファイルが無い／読み込めないスライドは自動でスキップされる。
const HERO_SLIDES: readonly HeroSlide[] = [
  { type: 'video', src: '/videos/hero.mp4', poster: '/videos/hero-poster.webp', alt: '福岡ランナーズ基地のイメージ映像' },
];

const DIRECTORY = [
  { href: '/runspot', label: 'ランスポット' },
  { href: '/blog', label: 'ブログ' },
  { href: '/links', label: 'リンク集' },
] as const;

export default function Home({allPosts,latestVideoId}:{allPosts:PostMetadata[];latestVideoId:string|null}) {
  const [lead, ...rest] = allPosts.slice(0, 6);

  return (
    <main id="main">
      <HeroSlider slides={HERO_SLIDES} />
      <section className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-6 md:pt-10">
        <Image
          src="/images/brand/logo-garage.webp"
          alt="福岡ランナーズ基地 FUKUOKA RUNNERS BASE"
          width={2048}
          height={467}
          className="w-full h-auto"
          priority
        />
        <h1 className="mt-6 mb-0 text-2xl md:text-4xl text-[var(--neutral-900)]">走りたい気持ちを、迷わず行動へ。</h1>
      </section>

      <nav aria-label="コンテンツ" className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-6 md:mt-8">
        <ul className="grid grid-cols-3 border-t border-l border-[var(--neutral-300)]">
          {DIRECTORY.map((item) => (
            <li key={item.href} className="border-r border-b border-[var(--neutral-300)]">
              <Link
                href={item.href}
                className="flex items-center justify-between gap-2 px-4 min-h-[64px] font-bold text-[var(--neutral-900)] hover:bg-[var(--ink)] hover:text-[var(--neutral-50)] transition-colors"
              >
                {item.label}
                <span className="text-[var(--mustard-500)]" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-12 md:mt-16">
        <div className="flex items-baseline justify-between mb-4 md:mb-6">
          <h2 className="mb-0 text-xl md:text-2xl">新着記事</h2>
          <Link href="/blog" className="text-sm font-bold text-[var(--mustard-700)] hover:underline underline-offset-4">すべて見る</Link>
        </div>
        {lead && (
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
            <Link href={`/posts/${encodeURIComponent(lead.slug)}`} className="block group">
              <div className="relative overflow-hidden bg-[var(--neutral-200)]" style={{ aspectRatio: '1200/630' }}>
                <Image src={lead.thumbnail || getDefaultNoImageUrl()} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
              <time dateTime={normalizeDateTime(lead.date)} className="block mt-3 text-xs text-[var(--neutral-400)]">{formatDate(normalizeDateTime(lead.date))}</time>
              <h3 className="mt-1 mb-0 text-xl md:text-2xl group-hover:underline underline-offset-4">{lead.title}</h3>
            </Link>
            <ul className="border-t border-[var(--neutral-300)]">
              {rest.map((post) => (
                <li key={post.slug} className="border-b border-[var(--neutral-300)]">
                  <Link href={`/posts/${encodeURIComponent(post.slug)}`} className="flex gap-4 py-3 group">
                    <span className="relative shrink-0 w-24 md:w-28 aspect-[1200/630] overflow-hidden bg-[var(--neutral-200)]">
                      <Image src={post.thumbnail || getDefaultNoImageUrl()} alt="" fill sizes="112px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <time dateTime={normalizeDateTime(post.date)} className="block text-xs text-[var(--neutral-400)]">{formatDate(normalizeDateTime(post.date))}</time>
                      <span className="block text-sm font-bold leading-snug text-[var(--neutral-900)] line-clamp-2 group-hover:underline underline-offset-4">{post.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {latestVideoId && (
        <section className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-12 md:mt-16">
          <div className="flex items-baseline justify-between mb-4 md:mb-6">
            <h2 className="mb-0 text-xl md:text-2xl">最新動画</h2>
            <a href="https://www.youtube.com/@fabprotv5303" className="text-sm font-bold text-[var(--mustard-700)] hover:underline underline-offset-4">YouTube</a>
          </div>
          <div className="relative w-full md:w-2/3" style={{ aspectRatio: '16/9' }}>
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${latestVideoId}?rel=0&modestbranding=1`}
              title="最新動画"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </main>
  );
}
