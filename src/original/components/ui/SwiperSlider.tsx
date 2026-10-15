'use client';

import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import Link from '@original/compat/Link';
import Image from '@original/compat/Image';
import type { PostMetadata } from '@original/types/post';
import { getDefaultNoImageUrl } from '@original/lib/assets';

interface SwiperSliderProps {
  posts: PostMetadata[];
}

export function SwiperSlider({ posts }: SwiperSliderProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <div
      className="w-full"
      style={{
        '--swiper-theme-color': 'var(--green-500)',
        '--swiper-navigation-color': '#fff',
        '--swiper-pagination-color': 'var(--green-500)',
      } as React.CSSProperties}
    >
      <Swiper
        modules={[Navigation, Autoplay, Pagination]}
        spaceBetween={16}
        slidesPerView={1}
        loop={true}
        autoplay={reducedMotion ? false : {
          delay: 5000,
          disableOnInteraction: false,
        }}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        }}
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        breakpoints={{
          640: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
          768: {
            slidesPerView: 3,
            spaceBetween: 24,
          },
        }}
        className="w-full h-full"
      >
        {posts.map((post, index) => {
          const thumbnail = post.thumbnail || getDefaultNoImageUrl();
          const isExternalUrl = thumbnail.startsWith('http');

          return (
            <SwiperSlide key={`${post.slug}-${index}`} className="relative">
              <Link
                href={`/posts/${encodeURIComponent(post.slug)}`}
                className="block w-full relative overflow-hidden rounded-lg group"
                style={{ aspectRatio: '1200/630', maxHeight: 630, boxShadow: 'var(--shadow-md)' }}
              >
                {isExternalUrl ? (
                  <Image
                    src={thumbnail}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    unoptimized
                    priority={index < 3}
                  />
                ) : (
                  <Image
                    src={thumbnail}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    priority={index < 3}
                  />
                )}

                {/* カテゴリバッジ — mustard-700 for WCAG AA contrast */}
                {post.category && (
                  <span
                    className="absolute top-0 left-0 px-3 py-1.5 text-xs md:text-sm font-semibold rounded-br-lg z-10"
                    style={{ backgroundColor: 'var(--mustard-700)', color: '#fff' }}
                  >
                    {post.category === 'training' && 'ランスポット'}
                    {post.category === 'article' && '記事'}
                  </span>
                )}

                {/* タイトルオーバーレイ — 強化グラデーション */}
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-16 pb-4 px-4 md:px-5 z-10">
                  <p
                    className="text-base md:text-lg line-clamp-2 text-center font-bold"
                    style={{ color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 4px 12px rgba(0,0,0,0.5)' }}
                  >
                    {post.title}
                  </p>
                </div>
              </Link>
            </SwiperSlide>
          );
        })}

        {/* ナビゲーションボタン */}
        <div className="swiper-button-next hidden md:flex" style={{ color: '#fff' }} />
        <div className="swiper-button-prev hidden md:flex" style={{ color: '#fff' }} />
      </Swiper>
    </div>
  );
}