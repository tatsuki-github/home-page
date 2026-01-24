'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { PostMetadata } from '@/types/post';

interface SwiperSliderProps {
  posts: PostMetadata[];
}

export function SwiperSlider({ posts }: SwiperSliderProps) {
  return (
    <div className="w-full h-[240px] sm:h-[300px] md:h-[400px] lg:h-[24vw] max-h-[600px] min-h-[240px]">
      <Swiper
        modules={[Navigation, Autoplay]}
        spaceBetween={16}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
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
          const thumbnail = post.thumbnail || 'https://fukuokarunning.blob.core.windows.net/images/noimage.webp';
          const isExternalUrl = thumbnail.startsWith('http');
          
          return (
            <SwiperSlide key={`${post.slug}-${index}`} className="relative">
              <Link
                href={`/posts/${encodeURIComponent(post.slug)}`}
                className="block w-full h-[80%] mt-[1%] relative overflow-hidden"
              >
                {isExternalUrl ? (
                  <Image
                    src={thumbnail}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    unoptimized
                    priority={index < 3}
                  />
                ) : (
                  <Image
                    src={thumbnail}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    priority={index < 3}
                  />
                )}
                
                {/* カテゴリバッジ */}
                {post.category && (
                  <span className="absolute top-0 left-0 bg-[var(--color-mustard)] text-white px-2 py-1 md:py-2 text-xs md:text-sm font-semibold rounded-br z-10">
                    {post.category === 'race' && '大会情報'}
                    {post.category === 'stadium' && '競技場情報'}
                    {post.category === 'training' && '練習場所'}
                    {post.category === 'article' && '記事'}
                  </span>
                )}
                
                {/* タイトルオーバーレイ */}
                <div className="absolute bottom-0 left-0 w-full h-12 md:h-16 flex flex-col justify-center items-center bg-black/70 text-white px-2 md:px-4 z-10">
                  <p className="text-xs md:text-sm lg:text-base line-clamp-2 text-center font-medium">{post.title}</p>
                </div>
              </Link>
            </SwiperSlide>
          );
        })}
        
        {/* ナビゲーションボタン */}
        <div className="swiper-button-next text-white hidden md:block" />
        <div className="swiper-button-prev text-white hidden md:block" />
      </Swiper>
    </div>
  );
}