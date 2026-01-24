import { getAllPosts } from '@/lib/posts/repository';
import { Loading } from '@/components/layout/Loading';
import { SwiperSlider } from '@/components/ui/SwiperSlider';
import { CategoryCard } from '@/components/ui/CategoryCard';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPRO',
  description: '福岡の陸上競技・ランニング情報サイト',
};

export default async function Home() {
  const allPosts = await getAllPosts();
  // 最新6件の記事を取得
  const newsPosts = allPosts.slice(0, 6);

  return (
    <>
      <Loading />
      
      {/* NEWSセクション */}
      <main id="main" className="mt-20 md:mt-24 px-4 md:px-6 lg:px-8 pb-0">
        <div className="news max-w-7xl mx-auto">
          <h2 className="main__title arial text-center text-3xl sm:text-4xl md:text-5xl lg:text-[48px] mb-6 md:mb-8">NEWS</h2>
          {newsPosts.length > 0 ? (
            <SwiperSlider posts={newsPosts} />
          ) : (
            <div className="text-center py-10">
              <p>記事がまだありません。</p>
            </div>
          )}
          
          {/* 競技場空き情報 */}
          <div className="stadiumVacancyInfo my-12 md:my-16 lg:my-20 text-center">
            <Link
              href="https://drive.google.com/file/d/12Z-pHHT5F_RIzIsw9EcxbKIDocdTXwoO/view?usp=share_link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="https://fukuokarunning.blob.core.windows.net/images/stadiumVacancyInfo.jpg"
                alt="競技場空き情報"
                width={800}
                height={400}
                className="w-full h-auto max-w-full"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            </Link>
          </div>
        </div>
      </main>

      {/* CONTENTSセクション */}
      <main className="main mt-12 md:mt-16 lg:mt-24 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="main__title arial text-center text-3xl sm:text-4xl md:text-5xl lg:text-[48px] mb-8 md:mb-12 lg:mb-16">CONTENTS</h2>
          <section className="main__contents w-full flex flex-wrap justify-between gap-4 md:gap-6">
            <CategoryCard
              href="/race"
              image="https://fukuokarunning.blob.core.windows.net/images/race.webp"
              alt="大会情報"
            />
            <CategoryCard
              href="/stadium"
              image="https://fukuokarunning.blob.core.windows.net/images/field_info.webp"
              alt="競技場情報"
            />
            <CategoryCard
              href="/trainingpage"
              image="https://fukuokarunning.blob.core.windows.net/images/practice_place.webp"
              alt="練習場所"
            />
            <CategoryCard
              href="/article"
              image="https://fukuokarunning.blob.core.windows.net/images/article.webp"
              alt="記事"
            />
          </section>
        </div>
      </main>

      {/* ABOUTセクション */}
      <main className="main mt-12 md:mt-16 lg:mt-24 px-4 md:px-6 lg:px-8 mb-12 md:mb-16 lg:mb-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="main__title arial text-center text-3xl sm:text-4xl md:text-5xl lg:text-[48px] mb-6 md:mb-8">ABOUT</h2>
          <div className="main__about flex mx-auto md:flex-row flex-col gap-6 md:gap-8">
            <div className="w-full md:w-1/2">
              <Image
                src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
                alt="FABPRO ロゴ"
                width={400}
                height={400}
                className="w-full h-auto"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <div className="w-full md:w-1/2 flex flex-col justify-center">
              <p className="text-base md:text-lg lg:text-[20px] mb-6 md:mb-8">
                FABPRO.jpは福岡の陸上競技・ランニング情報をまるっと詰め込んだ「かゆいところ」にも手が届くサイトです。
              </p>
              <Link
                href="/about_fabpro"
                className="inline-block px-6 py-3 text-white bg-[var(--color-mustard)] rounded-[20px] text-base md:text-lg lg:text-[20px] font-semibold shadow-[0_4px_12px_rgba(230,187,52,0.4)] hover:opacity-90 hover:shadow-[0_6px_16px_rgba(230,187,52,0.5)] transition-all duration-200 min-h-[44px] flex items-center justify-center w-fit"
              >
                もっと見る
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}