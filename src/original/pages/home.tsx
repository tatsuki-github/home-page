import { SwiperSlider } from '@original/components/ui/SwiperSlider';
import { CategoryCard } from '@original/components/ui/CategoryCard';
import { ButtonLink } from '@original/components/ui/Button';
import { EmptyState } from '@original/components/ui/EmptyState';
import { ScrollReveal } from '@original/components/ui/ScrollReveal';
import Image from '@original/compat/Image';


export const metadata = {
  title: '福岡ランナーズ基地',
  description: '走りたい気持ちを迷わず行動へ。福岡から発信するランニング情報サイトです。',
};

export default function Home({allPosts,latestVideoId}:{allPosts:import('@original/types/post').PostMetadata[];latestVideoId:string|null}) {
  // 最新6件の記事を取得
  const newsPosts = allPosts.slice(0, 6);

  return (
    <main id="main">
      {/* ─── HERO — 基地の看板 ─── */}
      <section className="px-4 md:px-6 lg:px-8" style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-12)' }}>
        <div className="max-w-5xl mx-auto text-center">
          <Image
            src="/images/brand/logo-garage.webp"
            alt="福岡ランナーズ基地 FUKUOKA RUNNERS BASE"
            width={2048}
            height={467}
            className="w-full h-auto animate-fade-in"
            priority
          />
          <h1
            className="animate-fade-in-up animate-delay-1"
            style={{
              fontSize: 'clamp(1.625rem, 1.1rem + 2.4vw, 3rem)',
              lineHeight: 1.35,
              color: 'var(--neutral-900)',
              marginTop: 'var(--space-8)',
              marginBottom: 'var(--space-4)',
            }}
          >
            走りたい気持ちを、<br className="sm:hidden" />
            <span style={{ color: 'var(--mustard-700)' }}>迷わず行動へ。</span>
          </h1>
          <p className="animate-fade-in-up animate-delay-2 max-w-2xl mx-auto text-[var(--neutral-600)] [text-wrap:pretty]">
            福岡のランナーが集まる、街の秘密基地。<br className="hidden md:block" />走る場所も、大会も、仲間も、ここから見つかります。
          </p>
          <div className="animate-fade-in-up animate-delay-3 flex flex-wrap justify-center gap-3 md:gap-4" style={{ marginTop: 'var(--space-6)' }}>
            <ButtonLink href="/runspot" variant="accent" size="lg">走る場所を探す →</ButtonLink>
            <ButtonLink href="/race" variant="primary" size="lg">大会を見つける</ButtonLink>
          </div>
        </div>
      </section>

      {/* ─── ステンシル帯 ─── */}
      <div className="bg-[var(--ink)] border-y-[6px] border-[var(--green-600)] overflow-hidden" aria-hidden="true">
        <Image
          src="/images/brand/logo-box.webp"
          alt=""
          width={1223}
          height={153}
          className="block w-full max-w-[640px] h-auto mx-auto"
        />
      </div>

      {/* ─── 最新動画 — ガレージの中で上映 ─── */}
      <section className="px-4 md:px-6 lg:px-8" style={{ paddingTop: 'var(--space-16)' }}>
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <h2 className="section-heading arial" style={{ marginBottom: 'var(--space-8)' }}>
              MOVIE
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={1}>
            <div className="garage">
              <div className="garage__body">
                <div className="garage__opening">
                  <span className="garage__ticks" aria-hidden="true" />
                  {latestVideoId ? (
                    <div className="relative w-full border-x-2 border-[var(--ink)]" style={{ paddingBottom: '56.25%' }}>
                      <iframe
                        className="absolute inset-0 w-full h-full"
                        src={`https://www.youtube.com/embed/${latestVideoId}?rel=0&modestbranding=1`}
                        title="最新動画"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="relative w-full flex items-center justify-center bg-[var(--neutral-100)] border-x-2 border-[var(--ink)]" style={{ aspectRatio: '16/9' }}>
                      <a
                        href="https://www.youtube.com/@fabprotv5303"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--mustard-700)] font-semibold hover:underline"
                      >
                        YouTubeチャンネルを見る →
                      </a>
                    </div>
                  )}
                  <span className="garage__ticks" aria-hidden="true" />
                </div>
              </div>
            </div>
          </ScrollReveal>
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
      <section className="px-4 md:px-6 lg:px-8" style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-16)' }}>
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
              <h2 className="section-heading arial mb-2">
                CONTENTS
              </h2>
              {/* Secondary: コンテキスト補足テキスト */}
              <p className="text-[var(--neutral-500)]" style={{ fontSize: 'var(--text-sm)' }}>
                基地の案内図。何から始めればいいか、迷わず見つかる
              </p>
            </div>
          </ScrollReveal>
          {/* 2 + 3 バランスグリッド: 上段50%×2 / 下段33%×3 */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 md:gap-6">
            <ScrollReveal delay={0} className="lg:col-span-3">
              <CategoryCard
                href="/runspot"
                image="/source-images/practice_place.webp"
                alt="福岡のランスポット情報"
                label="ランスポット情報"
                en="RUN SPOT"
              />
            </ScrollReveal>
            <ScrollReveal delay={0} className="lg:col-span-3">
              <CategoryCard
                href="/article"
                image="/source-images/article.webp"
                alt="ランニング・陸上競技ブログ記事"
                label="ブログ"
                en="BLOG"
              />
            </ScrollReveal>
            <ScrollReveal delay={1} className="lg:col-span-2">
              <CategoryCard
                href="/race"
                tone="orange"
                en="RACE"
                alt="福岡の陸上大会情報"
                label="大会情報"
              />
            </ScrollReveal>
            <ScrollReveal delay={1} className="lg:col-span-2">
              <CategoryCard
                href="/links"
                tone="ink"
                en="LINKS"
                alt="ランニング関連リンク集"
                label="リンク集"
              />
            </ScrollReveal>
            <ScrollReveal delay={2} className="lg:col-span-2">
              <CategoryCard
                href="/withlete"
                tone="olive"
                en="WITHLETE"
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
            <div className="max-w-3xl mx-auto text-center">
              <Image
                src="/images/brand/logo-text.webp"
                alt="福岡ランナーズ基地 FUKUOKA RUNNERS BASE"
                width={1185}
                height={187}
                className="w-full max-w-md h-auto mx-auto"
                style={{ marginBottom: 'var(--space-6)' }}
              />
              <p
                className="leading-relaxed text-[var(--neutral-700)]"
                style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-6)' }}
              >
                走りたい気持ちはあるけど、やり方も続け方もわからない。そんなランナーが迷わず走れて、無理なく楽しく続けられる状態をつくるサイトです。
              </p>
              <ButtonLink href="/about_fabpro" variant="accent" size="lg" className="w-fit">
                もっと見る →
              </ButtonLink>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}