/**
 * Carousel — 自動スライド / ドットインジケーター / 前後ボタン付きカルーセル
 *
 * 設計原則（Refactoring UI + UX Psychology）:
 * - インジケーターで現在位置を視覚的に示す（視覚的階層）
 * - 前後ボタンはオーバーレイとして配置し、コンテンツを邪魔しない
 * - shadow-md で浮き感を演出（エレベーションシステム）
 * - アクセシビリティ: role="region" + aria-live="polite" でスライド変化を通知
 * - [front-design] prefers-reduced-motion: 自動スライドを停止（Vestibular 配慮）
 * - [ux-psychology / Von Restorff] アクティブドットを拡大（w-6）+ 高コントラスト白で際立たせる
 * - [Fitts's Law] prev/next ボタンは min 44px × 44px のタッチターゲット
 * - [Jakob's Law] 矢印キー操作は業界標準に準拠
 */

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";

interface CarouselProps {
  items: ReactNode[];
  autoPlay?: boolean;
  interval?: number;
  loop?: boolean;
  showDots?: boolean;
  showArrows?: boolean;
  className?: string;
}

export function Carousel({
  items,
  autoPlay = false,
  interval = 4000,
  loop = true,
  showDots = true,
  showArrows = true,
  className = "",
}: CarouselProps) {
  const [current, setCurrent] = useState(0);
  const count = items.length;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // [front-design] prefers-reduced-motion: アニメーション・自動スライドを抑制
  const prefersReducedMotion =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  const goTo = useCallback(
    (index: number) => {
      if (loop) {
        setCurrent(((index % count) + count) % count);
      } else {
        setCurrent(Math.max(0, Math.min(index, count - 1)));
      }
    },
    [count, loop]
  );

  const prev = useCallback(() => goTo(current - 1), [current, goTo]);
  const next = useCallback(() => goTo(current + 1), [current, goTo]);

  // [front-design] prefers-reduced-motion が有効な場合は自動スライドを停止
  useEffect(() => {
    if (!autoPlay || prefersReducedMotion) return;
    timerRef.current = setInterval(next, interval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoPlay, interval, next, prefersReducedMotion]);

  // [Jakob's Law] 矢印キーでスライド操作（業界標準）
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [prev, next]);

  if (count === 0) return null;

  // transition クラス: prefers-reduced-motion 時はアニメーション無効
  const transitionClass = prefersReducedMotion
    ? ""
    : "transition-transform duration-500 ease-in-out";

  return (
    <div
      className={["relative overflow-hidden rounded-xl", className]
        .filter(Boolean)
        .join(" ")}
      role="region"
      aria-label="カルーセル"
      aria-roledescription="carousel"
    >
      {/* スライドトラック */}
      {/* [front-design] aria-live="polite" でスライド変化をスクリーンリーダーに通知 */}
      <div
        className={`flex ${transitionClass}`}
        style={{ transform: `translateX(-${current * 100}%)` }}
        aria-live="polite"
        aria-atomic="true"
      >
        {items.map((item, i) => (
          <div
            key={i}
            className="min-w-full"
            aria-hidden={i !== current}
            aria-roledescription="slide"
            aria-label={`スライド ${i + 1} / ${count}`}
          >
            {item}
          </div>
        ))}
      </div>

      {/* 前後ボタン */}
      {/* [Fitts's Law] タッチターゲットを 44×44px に拡大 */}
      {showArrows && count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            disabled={!loop && current === 0}
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow-md text-slate-700 hover:bg-white hover:shadow-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="前のスライド"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={next}
            disabled={!loop && current === count - 1}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow-md text-slate-700 hover:bg-white hover:shadow-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="次のスライド"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      {/* ドットインジケーター */}
      {/* [Von Restorff Effect] アクティブドットを w-6 に拡大 + 完全白で非アクティブと明確に区別 */}
      {showDots && count > 1 && (
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2"
          role="tablist"
          aria-label="スライド選択"
        >
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              onClick={() => goTo(i)}
              className={[
                "rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-black/30",
                // [Von Restorff] アクティブ: 白・拡大・完全不透明 / 非アクティブ: 半透明
                i === current
                  ? "h-2.5 w-7 bg-white shadow-sm"
                  : "h-2.5 w-2.5 bg-white/50 hover:bg-white/80",
              ].join(" ")}
              aria-label={`スライド ${i + 1}`}
              aria-selected={i === current}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// 使用例:
// <Carousel
//   autoPlay
//   interval={3000}
//   items={[
//     <img src="/slide1.jpg" alt="スライド1" className="w-full aspect-video object-cover" />,
//     <img src="/slide2.jpg" alt="スライド2" className="w-full aspect-video object-cover" />,
//     <div className="aspect-video bg-slate-700 flex items-center justify-center">
//       <p className="text-white text-2xl font-bold">スライド3</p>
//     </div>,
//   ]}
// />
