'use client';

import { useEffect, useRef, useState } from 'react';

export type HeroSlide =
  | { type: 'video'; src: string; poster?: string; alt: string }
  | { type: 'image'; src: string; alt: string };

const IMAGE_INTERVAL_MS = 5000;

/** 1枚目に動画、以降は写真を表示するファーストビュー用スライダー。動画は再生終了で、写真は一定時間で次へ進む。 */
export function HeroSlider({ slides }: { slides: readonly HeroSlide[] }) {
  const [available, setAvailable] = useState(slides);
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const count = available.length;
  const current = available[index];

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const next = () => setIndex((i) => (i + 1) % count);

  useEffect(() => {
    if (!current || count < 2 || current.type !== 'image' || reduceMotion) return;
    const timer = window.setTimeout(next, IMAGE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [index, count, current, reduceMotion]);

  if (!current) return null;

  const dropCurrent = () => {
    setAvailable((list) => list.filter((_, i) => i !== index));
    setIndex(0);
  };

  return (
    <div className="relative w-full overflow-hidden bg-[var(--ink)]" style={{ aspectRatio: '16/9', maxHeight: '70vh' }} role="region" aria-roledescription="carousel" aria-label="メインビジュアル">
      {current.type === 'video' ? (
        reduceMotion && current.poster ? (
          <img src={current.poster} alt={current.alt} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <video
            key={current.src}
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            src={current.src}
            poster={current.poster}
            aria-label={current.alt}
            autoPlay
            muted
            playsInline
            loop={count < 2}
            preload="metadata"
            onEnded={count > 1 ? next : undefined}
            onError={dropCurrent}
          />
        )
      ) : (
        <img key={current.src} src={current.src} alt={current.alt} className="absolute inset-0 w-full h-full object-cover" onError={dropCurrent} />
      )}
      {count > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
          {available.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}枚目を表示`}
              aria-current={i === index}
              className="w-6 h-6 flex items-center justify-center"
            >
              <span className={`block w-2.5 h-2.5 rounded-full border border-[var(--neutral-50)] ${i === index ? 'bg-[var(--neutral-50)]' : 'bg-transparent'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
