import { getAllPublishedPosts } from '@/lib/posts/repository';
import { SwiperSlider } from '@/components/ui/SwiperSlider';
import { CategoryCard } from '@/components/ui/CategoryCard';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import Image from 'next/image';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPRO',
  description: '福岡の陸上競技・ランニング情報サイト',
};

export default async function Home() {
  const allPosts = await getAllPublishedPosts();
  // 最新6件の記事を取得
  const newsPosts = allPosts.slice(0, 6);

  return (
    <main id="main">
      {/* ─── HERO セクション (Von Restorff + Peak-End) ─── */}
      <section className="relative bg-[var(--green-600)] overflow-hidden">
        {/* 微細なテクスチャオーバーレイ — フラットすぎない奥行き感 */}
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />
        <div
          className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex flex-col md:flex-row items-center relative"
          style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-16)', gap: 'var(--space-8)' }}
        >
          <div className="w-full md:w-1/2 text-center md:text-left">
            <h1
              className="animate-fade-in-up font-bold leading-tight"
              style={{ fontSize: 'var(--text-4xl)', color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.2)', marginBottom: 'var(--space-4)' }}
            >
              福岡の陸上・ランニング情報を、まるっと。
            </h1>
            <p
              className="animate-fade-in-up animate-delay-1 leading-relaxed"
              style={{ fontSize: 'var(--text-lg)', color: 'rgba(255,255,255,0.9)', marginBottom: 'var(--space-8)' }}
            >
              練習場所・競技場・大会情報から記事まで——
              <br className="hidden sm:block" />
              「かゆいところ」にも手が届くサイトです。
            </p>
            {/* Von Restorff Effect: プライマリCTAを視覚的に際立たせ、1画面の強調を1箇所に */}
            <div className="animate-fade-in-up animate-delay-2 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <ButtonLink
                href="/runspot"
                variant="tertiary"
                size="lg"
                className="shadow-[0_4px_14px_rgba(0,0,0,0.2)] font-bold px-10 hover:shadow-[0_6px_20px_rgba(0,0,0,0.25)] hover:scale-[1.03] transition-all duration-200"
                style={{ backgroundColor: '#fff', color: 'var(--green-700)', fontSize: 'var(--text-lg)' }}
              >
                🏃 ランスポットを探す
              </ButtonLink>
              <ButtonLink
                href="/article"
                variant="tertiary"
                size="lg"
                className="border border-white/30 hover:bg-white/10 font-medium"
                style={{ color: 'rgba(255,255,255,0.9)', fontSize: 'var(--text-base)' }}
              >
                ブログを読む
              </ButtonLink>
            </div>
          </div>
          <div className="w-full md:w-1/2 flex justify-center animate-scale-in animate-delay-1">
            <Image
              src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
              alt="FABPRO ロゴ"
              width={360}
              height={360}
              className="w-[60vw] max-w-[360px] h-auto drop-shadow-lg"
              priority
            />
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
      <section style={{ marginTop: 'var(--space-16)' }} className="px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
              <h2 className="section-heading arial mb-2">
                CONTENTS
              </h2>
              {/* Secondary: コンテキスト補足テキスト */}
              <p className="text-[var(--neutral-500)]" style={{ fontSize: 'var(--text-sm)' }}>
                ランニングに役立つ情報をカテゴリ別に探せます
              </p>
            </div>
          </ScrollReveal>
          {/* 2 + 3 バランスグリッド: 上段50%×2 / 下段33%×3 */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 md:gap-6">
            <ScrollReveal delay={0} className="lg:col-span-3">
              <CategoryCard
                href="/runspot"
                image="https://fukuokarunning.blob.core.windows.net/images/practice_place.webp"
                alt="ランスポット情報"
              />
            </ScrollReveal>
            <ScrollReveal delay={0} className="lg:col-span-3">
              <CategoryCard
                href="/article"
                image="https://fukuokarunning.blob.core.windows.net/images/article.webp"
                alt="ブログ"
              />
            </ScrollReveal>
            <ScrollReveal delay={1} className="lg:col-span-2">
              <CategoryCard
                href="/race"
                image="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="大会情報"
              />
            </ScrollReveal>
            <ScrollReveal delay={1} className="lg:col-span-2">
              <CategoryCard
                href="/links"
                image="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="リンク集"
              />
            </ScrollReveal>
            <ScrollReveal delay={2} className="lg:col-span-2">
              <CategoryCard
                href="/withlete"
                image="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="Withlete"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── ABOUT セクション ─── */}
      <section
        className="px-4 md:px-6 lg:px-8"
        style={{ marginTop: 'var(--space-16)', marginBottom: 'var(--space-16)' }}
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
                  FABPRO.jpは福岡の陸上競技・ランニング情報をまるっと詰め込んだ「かゆいところ」にも手が届くサイトです。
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