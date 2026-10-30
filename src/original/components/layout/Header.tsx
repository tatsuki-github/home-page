'use client';

import Link from '@original/compat/Link';
import Image from '@original/compat/Image';
import { useState, useEffect, useRef } from 'react';

import { useFocusTrap } from '@original/hooks/useFocusTrap';
import { useLockBodyScroll } from '@original/hooks/useLockBodyScroll';
import { HEADER_NAV_ITEMS, isNavParent } from '@original/lib/config/navigation';
import type { NavItem, NavParentItem } from '@original/lib/config/navigation';

// ─── アクティブ判定ヘルパー ───
// pathname が item.href に前方一致する場合にアクティブとみなす
function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

// ─── デスクトップ用ドロップダウンメニュー ───
// Effective TypeScript 項目29: タグ付きユニオンで分岐
function DesktopDropdown({ item, pathname }: { item: NavParentItem; pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  // Close delay timer to avoid accidental menu close when moving pointer
  const closeTimerRef = useRef<number | null>(null);
  const active = isActive(pathname, item.href);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  // Helpers to schedule/clear delayed close
  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };
  const scheduleClose = (delay = 180) => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      closeTimerRef.current = null;
    }, delay) as unknown as number;
  };

  return (
    <li
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        clearCloseTimer();
        setOpen(true);
      }}
      onMouseLeave={() => scheduleClose()}
    >
      <Link
        href={item.href}
        className={`site-nav-link text-[var(--neutral-900)] text-sm lg:text-base font-bold hover:text-[var(--mustard-700)] transition-colors py-2 px-2 lg:px-3 min-h-[44px] flex items-center relative whitespace-nowrap ${active ? 'text-[var(--mustard-700)]' : ''}`}
        aria-current={active ? 'page' : undefined}
        onFocus={() => {
          clearCloseTimer();
          setOpen(true);
        }}
        onBlur={() => scheduleClose(220)}
      >
        {item.label}
        <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
        {/* アクティブインジケーター — 下部アクセントバー */}
        {active && (
          <span className="absolute bottom-0 left-2 right-2 lg:left-3 lg:right-3 h-[3px] bg-[var(--mustard-500)]" />
        )}
      </Link>
      {open && (
        <ul
          className="absolute top-full left-0 mt-1 min-w-[200px] bg-[var(--neutral-50)] overflow-hidden z-50 border-2 border-[var(--ink)]"
          style={{ boxShadow: 'var(--shadow-lg)' }}
          onMouseEnter={() => clearCloseTimer()}
          onMouseLeave={() => scheduleClose()}
        >
          {item.children.map((child) => {
            const childActive = isActive(pathname, child.href);
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  className={`block px-5 py-3 text-sm font-medium transition-colors ${childActive ? 'bg-[var(--green-50)] text-[var(--green-700)] border-l-2 border-[var(--green-500)]' : 'text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)]'}`}
                  aria-current={childActive ? 'page' : undefined}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

// ─── デスクトップナビアイテム描画 ───
function DesktopNavItem({ item, pathname }: { item: NavItem; pathname: string }) {
  // 項目22: タグで分岐（型の絞り込み）
  if (isNavParent(item)) {
    return <DesktopDropdown item={item} pathname={pathname} />;
  }
  const active = isActive(pathname, item.href);
  return (
    <li>
      <Link
        href={item.href}
        className={`site-nav-link text-[var(--neutral-900)] text-sm lg:text-base font-bold hover:text-[var(--mustard-700)] transition-colors py-2 px-2 lg:px-3 min-h-[44px] flex items-center relative whitespace-nowrap ${active ? 'text-[var(--mustard-700)]' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        {item.label}
        {active && (
          <span className="absolute bottom-0 left-2 right-2 lg:left-3 lg:right-3 h-[3px] bg-[var(--mustard-500)]" />
        )}
      </Link>
    </li>
  );
}

// ─── モバイルナビアイテム描画 ───
function MobileNavItem({ item, onClose, pathname }: { item: NavItem; onClose: () => void; pathname: string }) {
  const [expanded, setExpanded] = useState(false);

  if (isNavParent(item)) {
    const active = isActive(pathname, item.href);
    return (
      <li className="mb-2">
        <button
          onClick={() => setExpanded(!expanded)}
          className={`text-[var(--neutral-700)] text-lg font-bold hover:text-[var(--green-700)] transition-colors w-full text-left py-3 px-4 min-h-[44px] flex items-center justify-between rounded-lg hover:bg-[var(--green-50)] ${active ? 'bg-[var(--green-50)] text-[var(--green-700)] border-l-2 border-[var(--green-500)]' : ''}`}
        >
          {item.label}
          <svg
            className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {expanded && (
          <ul className="pl-4">
            {item.children.map((child) => {
              const childActive = isActive(pathname, child.href);
              return (
                <li key={child.href}>
                  <Link
                    href={child.href}
                    onClick={onClose}
                    className={`text-base font-medium transition-colors block py-2 px-4 min-h-[44px] flex items-center rounded-lg hover:bg-[var(--green-50)] ${childActive ? 'text-[var(--green-700)] border-l-2 border-[var(--green-500)] bg-[var(--green-50)]' : 'text-[var(--neutral-600)] hover:text-[var(--green-700)]'}`}
                    aria-current={childActive ? 'page' : undefined}
                  >
                    {child.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  }

  const active = isActive(pathname, item.href);
  return (
    <li className="mb-2">
      <Link
        href={item.href}
        onClick={onClose}
        className={`text-[var(--neutral-700)] text-lg font-bold hover:text-[var(--green-700)] transition-colors block py-3 px-4 min-h-[44px] flex items-center rounded-lg hover:bg-[var(--green-50)] ${active ? 'bg-[var(--green-50)] text-[var(--green-700)] border-l-2 border-[var(--green-500)]' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        {item.label}
      </Link>
    </li>
  );
}

export function Header({pathname='/',items=HEADER_NAV_ITEMS}:{pathname?:string;items?:readonly NavItem[]}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const mobileMenuRef = useRef<HTMLElement>(null);

  useFocusTrap(mobileMenuRef, undefined, isOpen);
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

  useEffect(()=>{if(!isOpen)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setIsOpen(false)};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close)},[isOpen]);

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full bg-[var(--neutral-50)] z-30 flex justify-between items-center gap-4 h-16 md:h-20 px-4 md:px-6 lg:px-8 border-t-[6px] border-b-2 border-t-[var(--green-600)] border-b-[var(--ink)] ${
          isOpen ? 'open' : ''
        }`}
        id="header"
      >
        {/* ロゴ */}
        <div className="w-[190px] md:w-[210px] lg:w-[270px] shrink-0 h-auto">
          <Link href="/" className="block">
            <Image
              src="/images/brand/logo-text.webp"
              alt="福岡ランナーズ基地 FUKUOKA RUNNERS BASE"
              width={1185}
              height={187}
              className="w-full h-auto"
              priority
            />
          </Link>
        </div>

        {/* デスクトップメニュー */}
        <nav className="hidden md:block z-20">
          <ul className="flex gap-0 lg:gap-2">
            {items.map((item) => (
              <DesktopNavItem key={item.href} item={item} pathname={pathname} />
            ))}
          </ul>
        </nav>

        {/* モバイルメニューボタン */}
        {!isOpen && (
          <button
            type="button"
            id="hamburger"
            onClick={toggleMenu}
            className="md:hidden w-11 h-11 relative z-40 flex items-center justify-center rounded-lg hover:bg-[var(--neutral-100)] transition-colors"
            aria-label="メニュー"
            aria-expanded={isOpen}
          >
            <span className="block w-6 h-0.5 bg-[var(--neutral-700)] absolute top-3 transition-all duration-300" />
            <span className="block w-6 h-0.5 bg-[var(--neutral-700)] absolute top-5 transition-all duration-300" />
            <span className="block w-6 h-0.5 bg-[var(--neutral-700)] absolute top-7 transition-all duration-300" />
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
              className="md:hidden fixed top-0 right-0 w-[70vw] sm:w-[50vw] max-w-[300px] h-screen bg-[var(--neutral-50)] z-[40] transition-all duration-500 border-l-2 border-[var(--ink)]"
              style={{ boxShadow: 'var(--shadow-xl)' }}
            >
              {/* 閉じるボタン */}
              <button
                onClick={closeMenu}
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-[var(--neutral-700)] hover:bg-[var(--neutral-100)] rounded-lg transition-colors z-50"
                aria-label="メニューを閉じる"
              >
                <span className="text-3xl font-light leading-none">×</span>
              </button>
              <ul className="flex flex-col pt-20 px-4">
                {items.map((item) => (
                  <MobileNavItem key={item.href} item={item} onClose={closeMenu} pathname={pathname} />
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
