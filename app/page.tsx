import { getAllPublishedPosts } from '@/lib/posts/repository';
import { SwiperSlider } from '@/components/ui/SwiperSlider';
import { CategoryCard } from '@/components/ui/CategoryCard';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import Image from 'next/image';
import Link from 'next/link';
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
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="w-full md:w-1/2 text-center md:text-left">
            <h1
              className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4"
              style={{ color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}
            >
              福岡の陸上・ランニング情報を、まるっと。
            </h1>
            <p className="text-base md:text-lg leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.85)' }}>
              練習場所・競技場・大会情報から記事まで——「かゆいところ」にも手が届くサイトです。
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <ButtonLink
                href="/runspot"
                variant="tertiary"
                size="lg"
                className="shadow-[0_2px_8px_rgba(0,0,0,0.15)] font-bold"
                style={{ backgroundColor: '#fff', color: 'var(--green-700)' }}
              >
                ランスポットを探す
              </ButtonLink>
              <ButtonLink
                href="/article"
                variant="tertiary"
                size="lg"
                className="border-2 border-white/40 hover:bg-white/10 font-bold"
                style={{ color: '#fff' }}
              >
                記事を読む
              </ButtonLink>
            </div>
          </div>
          <div className="w-full md:w-1/2 flex justify-center">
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
      <section className="pt-16 md:pt-24 px-4 md:px-6 lg:px-8 pb-0">
        <div className="max-w-7xl mx-auto">
          <h2 className="section-heading arial mb-8 md:mb-12">
            NEWS
          </h2>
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
          </div>
        </section>

        {/* ─── CONTENTS セクション ─── */}
        <section className="mt-16 md:mt-24 px-4 md:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="section-heading arial mb-8 md:mb-12">
              CONTENTS
            </h2>
            <div className="w-full flex flex-wrap justify-between gap-4 md:gap-6">
              <CategoryCard
                href="/runspot"
                image="https://fukuokarunning.blob.core.windows.net/images/practice_place.webp"
                alt="ランスポット・競技場情報"
              />
              <CategoryCard
                href="/article"
                image="https://fukuokarunning.blob.core.windows.net/images/article.webp"
                alt="記事"
              />
            </div>
          </div>
        </section>

        {/* ─── ABOUT セクション ─── */}
        <section className="mt-16 md:mt-24 px-4 md:px-6 lg:px-8 mb-16 md:mb-24">
          <div className="max-w-7xl mx-auto">
            <h2 className="section-heading arial mb-8 md:mb-12">
              ABOUT
            </h2>
            <div className="flex mx-auto md:flex-row flex-col gap-8 md:gap-12 items-center">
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
                <p className="text-base md:text-lg lg:text-xl mb-8 leading-relaxed text-[var(--neutral-600)] prose-width">
                  FABPRO.jpは福岡の陸上競技・ランニング情報をまるっと詰め込んだ「かゆいところ」にも手が届くサイトです。
                </p>
                <ButtonLink href="/about_fabpro" variant="accent" size="lg" className="w-fit">
                  もっと見る →
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
    </main>
  );
}