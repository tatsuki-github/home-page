/**
 * ScrollToTop ボタン — Fitts's Law
 * 長いページで画面下部に到達したユーザーが効率的にトップへ戻れる。
 * ターゲットサイズ: 48×48px (WCAG 44px 基準超) + サムゾーン配置 (右下)
 */
'use client';

import { useEffect, useState } from 'react';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // reduced-motion を尊重
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function handleScroll() {
      setVisible(window.scrollY > 400);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[var(--green-600)] text-white flex items-center justify-center transition-all duration-300 hover:bg-[var(--green-700)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.25)] hover:-translate-y-0.5 active:translate-y-0 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
      aria-label="ページトップへ戻る"
      style={{ boxShadow: 'var(--shadow-lg)' }}
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
      </svg>
    </button>
  );
}
