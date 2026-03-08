/**
 * GalleryGrid — 画像ギャラリー + ライトボックス
 *
 * 設計原則（Refactoring UI + front-design）:
 * - グリッドは Masonry ではなく均一グリッドで整列感を優先
 * - ホバーで薄いオーバーレイ + ズームアイコン（インタラクション可能を示す）
 * - ライトボックスは画面全体を暗転（--shadow-xl レベルのオーバーレイ）
 * - 前後ナビゲーションは矢印キーも対応（キーボードアクセシビリティ）
 * - UGC 画像は object-fit: cover で統一アスペクト比
 * - [front-design] カード/グリッドのレスポンシブデザイン: columns に応じた段階的な grid-cols
 * - [front-design] 空の状態のデザイン: EmptyState コンポーネント付き
 * - [front-design] WCAG AA コントラスト: オーバーレイのコントラスト比を確保
 * - [Fitts's Law] ライトボックスの閉じる・前後ボタンは 44px 以上
 */

import { useState, useEffect, useCallback } from "react";

export interface GalleryImage {
  id: string | number;
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

type GalleryColumns = 2 | 3 | 4 | 5;
type GalleryAspect = "square" | "video" | "portrait";

interface GalleryGridProps {
  images: GalleryImage[];
  columns?: GalleryColumns;
  aspect?: GalleryAspect;
  lightbox?: boolean;
  gap?: "sm" | "md" | "lg";
  onImageClick?: (image: GalleryImage, index: number) => void;
}

// [front-design] レスポンシブ: モバイル 2列 → タブレット・PC で段階的に拡張
const colClasses: Record<GalleryColumns, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
};

const aspectClasses: Record<GalleryAspect, string> = {
  square: "aspect-square",
  video: "aspect-video",
  portrait: "aspect-[3/4]",
};

const gapClasses = { sm: "gap-1", md: "gap-2", lg: "gap-4" };

export function GalleryGrid({
  images,
  columns = 3,
  aspect = "square",
  lightbox = true,
  gap = "md",
  onImageClick,
}: GalleryGridProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const openLightbox = useCallback(
    (idx: number) => {
      if (lightbox) setLightboxIdx(idx);
      onImageClick?.(images[idx], idx);
    },
    [lightbox, images, onImageClick]
  );

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);

  const prev = useCallback(() => {
    setLightboxIdx((i) =>
      i !== null ? (i - 1 + images.length) % images.length : null
    );
  }, [images.length]);

  const next = useCallback(() => {
    setLightboxIdx((i) =>
      i !== null ? (i + 1) % images.length : null
    );
  }, [images.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightboxIdx, closeLightbox, prev, next]);

  // スクロールロック
  useEffect(() => {
    document.body.style.overflow = lightboxIdx !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIdx]);

  // [front-design] 空の状態のデザイン
  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
          <svg
            className="h-8 w-8 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="mt-3 text-sm font-medium text-slate-700">画像がありません</p>
        <p className="mt-1 text-xs text-slate-400">画像を追加してギャラリーを作成してください</p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid ${colClasses[columns]} ${gapClasses[gap]}`} role="list">
        {images.map((img, idx) => (
          <div key={img.id} role="listitem">
            <button
              type="button"
              onClick={() => openLightbox(idx)}
              className={[
                "group relative block w-full overflow-hidden rounded-lg",
                aspectClasses[aspect],
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
              ].join(" ")}
              aria-label={`${img.alt}（クリックで拡大）`}
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)" }}
              />
              {/* [front-design] WCAG AA: オーバーレイで十分なコントラストを確保 */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/30">
                <ZoomIcon className="h-8 w-8 text-white opacity-0 drop-shadow-lg transition-opacity duration-200 group-hover:opacity-100" />
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* ライトボックス */}
      {lightboxIdx !== null && (
        <Lightbox
          image={images[lightboxIdx]}
          total={images.length}
          current={lightboxIdx}
          onClose={closeLightbox}
          onPrev={prev}
          onNext={next}
        />
      )}
    </>
  );
}

interface LightboxProps {
  image: GalleryImage;
  total: number;
  current: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function Lightbox({ image, total, current, onClose, onPrev, onNext }: LightboxProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="画像ビューア"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
      onClick={onClose}
    >
      {/* コンテンツ（クリック伝播を止める） */}
      <div
        className="relative flex max-h-screen max-w-screen-lg flex-col items-center px-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={image.src}
          alt={image.alt}
          className="max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl"
        />
        {image.caption && (
          // [front-design] WCAG AA: 薄い背景上の文字は text-slate-200 で 4.5:1 以上確保
          <p className="mt-3 text-sm text-slate-200">{image.caption}</p>
        )}
        {/* カウンター */}
        <p className="mt-2 text-xs text-slate-400" aria-live="polite" aria-atomic="true">
          {current + 1} / {total}
        </p>
      </div>

      {/* [Fitts's Law] 閉じるボタンは 44×44px */}
      <button
        type="button"
        onClick={onClose}
        aria-label="閉じる"
        className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
        </svg>
      </button>

      {/* [Fitts's Law] 前へボタンは 44×44px */}
      {total > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="前の画像"
          className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {/* [Fitts's Law] 次へボタンは 44×44px */}
      {total > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label="次の画像"
          className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

function ZoomIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" strokeLinecap="round" />
    </svg>
  );
}

// 使用例:
// const images: GalleryImage[] = [
//   { id: 1, src: "/photo1.jpg", alt: "山の写真", caption: "富士山" },
//   { id: 2, src: "/photo2.jpg", alt: "海の写真" },
// ];
// <GalleryGrid images={images} columns={4} aspect="square" lightbox />
