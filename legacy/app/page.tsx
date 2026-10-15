import { getAllPublishedPosts } from '@/lib/posts/repository';
import { SwiperSlider } from '@/components/ui/SwiperSlider';
import { CategoryCard } from '@/components/ui/CategoryCard';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import Image from 'next/image';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '福岡ランナーズ基地',
  description: '走りたい気持ちを迷わず行動へ。福岡から発信するランニング情報サイトです。',
};

/** YouTube RSSフィードから最新動画IDを取得 */
async function getLatestYouTubeVideoId(): Promise<string | null> {
  try {
    const channelId = 'UCdkbd8F4ppChr2kKREQ-nKQ';
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const xml = await res.text();
    const match = xml.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const [allPosts, latestVideoId] = await Promise.all([
    getAllPublishedPosts(),
    getLatestYouTubeVideoId(),
  ]);
  // 最新6件の記事を取得
  const newsPosts = allPosts.slice(0, 6);

  return (
    <main id="main">
      {/* ─── HERO セクション ─── */}
      <section className="relative bg-white overflow-hidden border-b border-[var(--neutral-200)]">
        <div
          className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8"
          style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-12)' }}
        >
          {/* キャッチコピー */}
          <div className="text-center animate-fade-in-up" style={{ marginBottom: 'var(--space-6)' }}>
            <h1
              className="font-bold"
              style={{
                fontSize: 'var(--text-4xl)',
                lineHeight: 1.25,
                color: 'var(--neutral-900)',
                letterSpacing: '-0.01em',
              }}
            >
              走りたい気持ちを、<span style={{ color: 'var(--green-600)' }}>迷わず行動へ。</span>
            </h1>
          </div>

          {/* 動画 — フル幅で大きく */}
          <div className="w-full animate-fade-in animate-delay-1">
            {latestVideoId ? (
              <div
                className="relative w-full rounded-2xl overflow-hidden"
                style={{ paddingBottom: '56.25%', boxShadow: 'var(--shadow-xl)' }}
              >
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${latestVideoId}?rel=0&modestbranding=1`}
                  title="最新動画"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div
                className="relative w-full rounded-2xl flex items-center justify-center bg-[var(--neutral-100)]"
                style={{ aspectRatio: '16/9', boxShadow: 'var(--shadow-xl)' }}
              >
                <a
                  href="https://www.youtube.com/@fabprotv5303"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--green-600)] font-semibold hover:underline"
                >
                  YouTubeチャンネルを見る →
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── NEWS セクション ─── */}
      <section style={{ paddingTop: 'var(--space-16)', paddingBottom: '0' }} className="px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <h2 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
              NEWS
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={1}>
            {newsPosts.length > 0 ? (
              <SwiperSlider posts={newsPosts} />
            ) : (
              <EmptyState
                emoji="📰"
                heading="記事がまだありません"
                description="最新のランニング・陸上競技情報をお届けします"
                ctaLabel="記事を見る"
                ctaHref="/article"
              />
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* ─── CONTENTS セクション ─── */}
      <section className="bg-white px-4 md:px-6 lg:px-8" style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-16)' }}>
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
              <h2 className="section-heading arial mb-2">
                CONTENTS
              </h2>
              {/* Secondary: コンテキスト補足テキスト */}
              <p className="text-[var(--neutral-500)]" style={{ fontSize: 'var(--text-sm)' }}>
                何から始めればいいか、迷わず見つかる
              </p>
            </div>
          </ScrollReveal>
          {/* 2 + 3 バランスグリッド: 上段50%×2 / 下段33%×3 */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 md:gap-6">
            <ScrollReveal delay={0} className="lg:col-span-3">
              <CategoryCard
                href="/runspot"
                image="https://fukuokarunning.blob.core.windows.net/images/practice_place.webp"
                alt="福岡のランスポット情報"
                label="ランスポット情報"
              />
            </ScrollReveal>
            <ScrollReveal delay={0} className="lg:col-span-3">
              <CategoryCard
                href="/article"
                image="https://fukuokarunning.blob.core.windows.net/images/article.webp"
                alt="ランニング・陸上競技ブログ記事"
                label="ブログ"
              />
            </ScrollReveal>
            <ScrollReveal delay={1} className="lg:col-span-2">
              <CategoryCard
                href="/race"
                image="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="福岡の陸上大会情報"
                label="大会情報"
              />
            </ScrollReveal>
            <ScrollReveal delay={1} className="lg:col-span-2">
              <CategoryCard
                href="/links"
                image="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="ランニング関連リンク集"
                label="リンク集"
              />
            </ScrollReveal>
            <ScrollReveal delay={2} className="lg:col-span-2">
              <CategoryCard
                href="/withlete"
                image="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="Withlete ランニングアプリ"
                label="Withlete"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── ABOUT セクション ─── */}
      <section
        className="px-4 md:px-6 lg:px-8 bg-[var(--green-50)]"
        style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-16)' }}
      >
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <h2 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
              ABOUT
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={1}>
            <div className="flex mx-auto md:flex-row flex-col items-center" style={{ gap: 'var(--space-8)' }}>
              <div className="w-full md:w-1/2">
                <Image
                  src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                  alt="FABPRO ロゴ"
                  width={400}
                  height={400}
                  className="w-full h-auto rounded-lg"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center">
                <p
                  className="leading-relaxed text-[var(--neutral-600)] prose-width"
                  style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-6)' }}
                >
                  走りたい気持ちはあるけど、やり方も続け方もわからない。そんなランナーが迷わず走れて、無理なく楽しく続けられる状態をつくるサイトです。
                </p>
                <ButtonLink href="/about_fabpro" variant="accent" size="lg" className="w-fit">
                  もっと見る →
                </ButtonLink>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}