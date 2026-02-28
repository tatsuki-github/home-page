'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  /** 追加の遅延クラス (scroll-reveal-delay-1 等) */
  delay?: 0 | 1 | 2 | 3 | 4;
  /** IntersectionObserver の threshold (デフォルト 0.15) */
  threshold?: number;
  /** 追加のクラス名 */
  className?: string;
}

/**
 * スクロール連動フェードイン — IntersectionObserver ベース
 * prefers-reduced-motion: reduce の場合はアニメーションなしで即表示
 */
export function ScrollReveal({
  children,
  delay = 0,
  threshold = 0.15,
  className = '',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // reduced-motion 対応: アニメーション不要なら即表示
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      el.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const delayClass = delay > 0 ? `scroll-reveal-delay-${delay}` : '';

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${delayClass} ${className}`}
    >
      {children}
    </div>
  );
}
