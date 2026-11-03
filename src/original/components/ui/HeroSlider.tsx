'use client';

import { useEffect, useRef, useState } from 'react';

export type HeroSlide =
  | { type: 'youtube'; playlist: string; alt: string }
  | { type: 'image'; src: string; alt: string };

const IMAGE_INTERVAL_MS = 5000;
const YOUTUBE_ORIGIN = 'https://www.youtube.com';

const slideKey = (slide: HeroSlide) => (slide.type === 'youtube' ? slide.playlist : slide.src);

/** 1枚目にYouTube動画、以降は写真を表示するファーストビュー用スライダー。動画は再生終了で、写真は一定時間で次へ進む。 */
export function HeroSlider({ slides }: { slides: readonly HeroSlide[] }) {
  const [available, setAvailable] = useState(slides);
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const count = available.length;
  const current = available[index];

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const next = () => setIndex((i) => (i + 1) % count);

  // 画像は一定時間で次へ
  useEffect(() => {
    if (!current || count < 2 || current.type !== 'image' || reduceMotion) return;
    const timer = window.setTimeout(next, IMAGE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [index, count, current, reduceMotion]);

  // YouTubeは再生終了で次へ。再生リストでは終了後に次の動画へ移ることがあるため、
  // 状態0・再生リスト位置の変化・再生位置が末尾に達した時のいずれかで進める。
  useEffect(() => {
    if (!current || current.type !== 'youtube' || count < 2) return;
    let advanced = false;
    const advance = () => {
      if (advanced) return;
      advanced = true;
      next();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE_ORIGIN || event.source !== frameRef.current?.contentWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        const info = data?.info;
        if (data?.event === 'onStateChange' && info === 0) advance();
        if (data?.event === 'infoDelivery' && info) {
          if (typeof info.playlistIndex === 'number' && info.playlistIndex > 0) advance();
          if (info.duration > 0 && info.currentTime >= info.duration - 0.4) advance();
        }
      } catch {
        /* YouTube以外の形式は無視 */
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [index, count, current]);

  if (!current) return null;

  const dropCurrent = () => {
    setAvailable((list) => list.filter((_, i) => i !== index));
    setIndex(0);
  };

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
    mute: '1',
    cc_load_policy: '0',
    autoplay: reduceMotion ? '0' : '1',
  });
  if (count < 2) params.set('loop', '1');
  if (current.type === 'youtube') {
    params.set('listType', 'playlist');
    params.set('list', current.playlist);
  }

  return (
    <div className="relative w-full overflow-hidden bg-[var(--ink)]" style={{ aspectRatio: '16/9', maxHeight: '70vh' }} role="region" aria-roledescription="carousel" aria-label="メインビジュアル">
      {current.type === 'youtube' ? (
        <iframe
          key={current.playlist}
          ref={frameRef}
          className="absolute inset-0 w-full h-full"
          src={`${YOUTUBE_ORIGIN}/embed?${params}`}
          title={current.alt}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          onLoad={() => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), YOUTUBE_ORIGIN)}
        />
      ) : (
        <img key={current.src} src={current.src} alt={current.alt} className="absolute inset-0 w-full h-full object-cover" onError={dropCurrent} />
      )}
      {count > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 pointer-events-none">
          {available.map((slide, i) => (
            <button
              key={slideKey(slide)}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}枚目を表示`}
              aria-current={i === index}
              className="w-6 h-6 flex items-center justify-center pointer-events-auto"
            >
              <span className={`block w-2.5 h-2.5 rounded-full border border-[var(--neutral-50)] ${i === index ? 'bg-[var(--neutral-50)]' : 'bg-transparent'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
