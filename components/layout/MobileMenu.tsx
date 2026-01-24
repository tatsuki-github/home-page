'use client';

import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMobileMenu } from '@/hooks/useMobileMenu';
import { useHeaderHeight } from '@/hooks/useHeaderHeight';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import { NAV_ITEMS } from '@/lib/config/navigation';
import { Z_INDEX } from '@/lib/config/ui';
import { AuthSection } from './AuthSection';
import type { Session } from 'next-auth';

interface MobileMenuProps {
  session: Session | null;
}

export function MobileMenu({ session }: MobileMenuProps) {
  const { isOpen, toggle, close } = useMobileMenu();
  const { height: headerHeight, mounted } = useHeaderHeight();
  const pathname = usePathname();

  // メニューが開いている間、背景のスクロールを無効化
  useLockBodyScroll(isOpen);

  // サーバーサイドレンダリング時はシンプルなボタンのみ
  if (!mounted) {
    return (
      <button
        type="button"
        className="md:hidden p-2 rounded-lg text-zinc-600 dark:text-zinc-400 flex-shrink-0"
        aria-label="メニュー"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    );
  }

  const menuContent = isOpen ? (
    <>
      {/* オーバーレイ */}
      <div
        className="fixed bg-black/50 md:hidden"
        style={{
          top: `${headerHeight}px`,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: Z_INDEX.overlay,
        }}
        onClick={close}
        aria-hidden="true"
      />

      {/* モバイルメニュー */}
      <div
        className="fixed bg-white dark:bg-zinc-900 md:hidden overflow-y-auto"
        style={{
          top: `${headerHeight}px`,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: Z_INDEX.mobileMenu,
        }}
      >
        <nav className="flex flex-col p-4 sm:p-6 space-y-3 sm:space-y-4">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className={`text-base font-medium py-2 px-4 rounded-lg transition-colors ${
                  isActive
                    ? 'text-black dark:text-zinc-50 bg-zinc-100 dark:bg-zinc-800'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* 認証セクション */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <AuthSection session={session} />
          </div>
        </nav>
      </div>
    </>
  ) : null;

  return (
    <>
      {/* ハンバーガーボタン */}
      <button
        type="button"
        onClick={toggle}
        className="md:hidden p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 flex-shrink-0"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'メニューを閉じる' : 'メニューを開く'}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          {isOpen ? (
            <path d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Portalを使ってbody直下にメニューをレンダリング */}
      {mounted && typeof document !== 'undefined' && createPortal(menuContent, document.body)}
    </>
  );
}
