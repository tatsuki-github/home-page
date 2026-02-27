'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';

const NAV_ITEMS = [
  { href: '/runspot', label: 'ランスポット' },
  { href: '/article', label: '記事' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const mobileMenuRef = useRef<HTMLElement>(null);

  useFocusTrap(mobileMenuRef);
  useLockBodyScroll(isOpen);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full bg-[var(--green-600)] z-30 flex justify-between items-center h-16 md:h-20 px-4 md:px-6 lg:px-8 ${
          isOpen ? 'open' : ''
        }`}
        id="header"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        {/* ロゴ */}
        <div className="w-[120px] md:w-[140px] h-auto">
          <Link href="/" className="block">
            <Image
              src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
              alt="FABPRO ロゴ"
              width={140}
              height={80}
              className="w-full h-auto"
              priority
            />
          </Link>
        </div>

        {/* デスクトップメニュー */}
        <nav className="hidden md:block z-20">
          <ul className="flex gap-4 lg:gap-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white text-base lg:text-lg font-bold hover:text-[var(--green-100)] transition-colors py-2 px-3 min-h-[44px] flex items-center rounded-lg hover:bg-white/10"
                  style={{ color: 'white' }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* モバイルメニューボタン */}
        {!isOpen && (
          <button
            type="button"
            id="hamburger"
            onClick={toggleMenu}
            className="md:hidden w-11 h-11 relative z-40 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
            aria-label="メニュー"
            aria-expanded={isOpen}
          >
            <span className="block w-6 h-0.5 bg-white absolute top-3 transition-all duration-300" />
            <span className="block w-6 h-0.5 bg-white absolute top-5 transition-all duration-300" />
            <span className="block w-6 h-0.5 bg-white absolute top-7 transition-all duration-300" />
          </button>
        )}

        {/* モバイルメニューとオーバーレイ */}
        {mounted && isOpen && (
          <>
            {/* オーバーレイ */}
            <div
              id="overlay"
              onClick={closeMenu}
              className="fixed top-0 left-0 w-screen h-screen bg-black/30 z-[35] transition-opacity duration-500"
            />

            {/* メニュー */}
            <nav
              ref={mobileMenuRef}
              className="md:hidden fixed top-0 right-0 w-[70vw] sm:w-[50vw] max-w-[300px] h-screen bg-[var(--green-600)] z-[40] transition-all duration-500"
              style={{ boxShadow: 'var(--shadow-xl)' }}
            >
              {/* 閉じるボタン */}
              <button
                onClick={closeMenu}
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-white hover:bg-white/10 rounded-lg transition-colors z-50"
                aria-label="メニューを閉じる"
              >
                <span className="text-3xl font-light leading-none">×</span>
              </button>
              <ul className="flex flex-col pt-20 px-4">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href} className="mb-2">
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      className="text-white text-lg font-bold hover:text-[var(--green-100)] transition-colors block py-3 px-4 min-h-[44px] flex items-center rounded-lg hover:bg-white/10"
                      style={{ color: 'white' }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}
      </header>
      {/* ヘッダーの高さ分のスペーサー */}
      <div className="h-16 md:h-20" />
    </>
  );
}
